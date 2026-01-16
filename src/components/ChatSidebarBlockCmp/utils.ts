import { Message, ChatDay } from './types';

// Helper function to get ordinal suffix for a day (1st, 2nd, 3rd, 4th, etc.)
const getOrdinalSuffix = (day: number): string => {
  if (day > 3 && day < 21) return 'th';

  switch (day % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
};

// Generate dummy messages for a specific day
export const generateDummyMessages = (
  day: string,
  count: number,
  startId: number
): Message[] => {
  const messages: Message[] = [];
  const senders = ['me', 'other'];
  const senderNames = ['You', 'Phoenix Baker', 'Sarah Johnson', 'Mike Chen'];
  const sampleMessages = [
    'Hey, how are you doing?',
    'Can you review this document when you get a chance?',
    'Thanks for your help! I really appreciate it.',
    'Let me know if you need anything else.',
    'Perfect! That works for me.',
    'I will get back to you soon.',
    'Sounds good to me.',
    'Great job on the presentation!',
    'Could you send me the updated version?',
    'I have a quick question about the project.',
  ];

  for (let i = 0; i < count; i++) {
    const sender = senders[Math.floor(Math.random() * senders.length)];
    const senderName =
      sender === 'me'
        ? 'You'
        : senderNames[Math.floor(Math.random() * (senderNames.length - 1)) + 1];
    const hasAttachment = Math.random() > 0.7;
    const hasMessage = !hasAttachment || Math.random() > 0.3;

    const hours = Math.floor(Math.random() * 12) + 1;
    const minutes = Math.floor(Math.random() * 60);
    const ampm = Math.random() > 0.5 ? 'pm' : 'am';
    const timestamp = `${hours}:${minutes.toString().padStart(2, '0')}${ampm}`;

    messages.push({
      id: `${startId + i}`,
      sender,
      senderName,
      message: hasMessage
        ? sampleMessages[Math.floor(Math.random() * sampleMessages.length)]
        : '',
      timestamp,
      isAttachment: hasAttachment,
      attachmentName: hasAttachment
        ? `Document_${Math.floor(Math.random() * 1000)}.pdf`
        : undefined,
      attachmentSize: hasAttachment
        ? `${(Math.random() * 5 + 0.1).toFixed(2)} MB`
        : undefined,
      attachmentType: hasAttachment ? 'pdf' : undefined,
    });
  }

  return messages;
};

// Format date for grouping/separator (e.g., "January 8th, 2026")
const formatDateLabel = (date: Date): string => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const messageDate = new Date(date);
  messageDate.setHours(0, 0, 0, 0);

  const diffTime = today.getTime() - messageDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';

  // For older dates, format as "Month DDth, YYYY" (e.g., "January 8th, 2026")
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const day = messageDate.getDate();
  const month = monthNames[messageDate.getMonth()];
  const year = messageDate.getFullYear();

  return `${month} ${day}${getOrdinalSuffix(day)}, ${year}`;
};

// Parse timestamp string (e.g., "Jan 8th 2026, 2:12 AM") back to Date
const parseTimestamp = (timestamp: string): Date | null => {
  // Try to parse format "Jan 8th 2026, 2:12 AM"
  const monthNames: { [key: string]: number } = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11,
  };

  // Match pattern: "Jan 8th 2026, 2:12 AM"
  const match = timestamp.match(
    /^(\w{3})\s+(\d{1,2})(?:st|nd|rd|th)\s+(\d{4}),\s+(\d{1,2}):(\d{2})\s+(AM|PM)$/i
  );

  if (match) {
    const [, monthStr, dayStr, yearStr, hoursStr, minutesStr, ampm] = match;
    const month = monthNames[monthStr];
    const day = parseInt(dayStr, 10);
    const year = parseInt(yearStr, 10);
    let hours = parseInt(hoursStr, 10);
    const minutes = parseInt(minutesStr, 10);

    // Convert 12-hour to 24-hour format
    if (ampm.toUpperCase() === 'PM' && hours !== 12) {
      hours += 12;
    } else if (ampm.toUpperCase() === 'AM' && hours === 12) {
      hours = 0;
    }

    if (month !== undefined) {
      return new Date(year, month, day, hours, minutes);
    }
  }

  // Try to parse as ISO date string
  const isoMatch = timestamp.match(/\d{4}-\d{2}-\d{2}/);

  if (isoMatch) {
    const date = new Date(timestamp);

    if (!isNaN(date.getTime())) {
      return date;
    }
  }

  return null;
};

// Parse full date label (e.g., "January 8th, 2026") back to Date for sorting
const parseFullDateLabel = (label: string): Date | null => {
  const monthNames: { [key: string]: number } = {
    January: 0,
    February: 1,
    March: 2,
    April: 3,
    May: 4,
    June: 5,
    July: 6,
    August: 7,
    September: 8,
    October: 9,
    November: 10,
    December: 11,
  };

  // Match pattern: "January 8th, 2026"
  const match = label.match(/^(\w+)\s+(\d{1,2})(?:st|nd|rd|th),\s+(\d{4})$/);

  if (match) {
    const [, monthStr, dayStr, yearStr] = match;
    const month = monthNames[monthStr];
    const day = parseInt(dayStr, 10);
    const year = parseInt(yearStr, 10);

    if (month !== undefined) {
      return new Date(year, month, day);
    }
  }

  return null;
};

// Group messages by date
export const groupMessagesByDate = (messages: Message[]): ChatDay[] => {
  const grouped: { [key: string]: Message[] } = {};

  messages.forEach((msg) => {
    // Try to extract date from timestamp or use current date
    let dateLabel = 'Today';

    // If timestamp contains date information, try to parse it
    if (msg.timestamp) {
      try {
        const parsedDate = parseTimestamp(msg.timestamp);

        if (parsedDate) {
          dateLabel = formatDateLabel(parsedDate);
        }
      } catch (e) {
        dateLabel = 'Today';
      }
    }

    if (!grouped[dateLabel]) {
      grouped[dateLabel] = [];
    }
    grouped[dateLabel].push(msg);
  });

  // Sort dates: Today first, then Yesterday, then by date (oldest first)
  const sortedDates = Object.keys(grouped).sort((a, b) => {
    if (a === 'Today') return 1;
    if (b === 'Today') return -1;
    if (a === 'Yesterday') return 1;
    if (b === 'Yesterday') return -1;

    // Parse dates for proper chronological sorting
    const dateA = parseFullDateLabel(a);
    const dateB = parseFullDateLabel(b);

    if (dateA && dateB) {
      return dateA.getTime() - dateB.getTime();
    }

    return a.localeCompare(b);
  });

  return sortedDates.map((date) => ({
    date,
    messages: grouped[date],
  }));
};

// Format timestamp for individual messages (e.g., "Jan 8th 2026, 2:12 AM")
export const formatTime = (date: Date = new Date()): string => {
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  const day = date.getDate();
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();

  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const displayMinutes = minutes.toString().padStart(2, '0');

  return `${month} ${day}${getOrdinalSuffix(
    day
  )} ${year}, ${displayHours}:${displayMinutes} ${ampm}`;
};

export const MESSAGES_PER_PAGE = 9;
