import { useEffect } from 'react';
import { useSelector } from 'react-redux';

import type { RootState } from '../redux/store';

/**
 * Custom hook to listen to socket events
 * @param eventName - Name of the socket event to listen to
 * @param handler - Callback function to handle the event
 * @param dependencies - Optional dependencies array for the effect
 *
 * @example
 * ```tsx
 * useSocketEvent('order_updated', (data) => {
 *   console.log('Order updated:', data);
 *   setOrders(prev => [...prev, data]);
 * });
 * ```
 */
export const useSocketEvent = (
  eventName: string,
  handler: (data: any) => void,
  dependencies: any[] = []
) => {
  const socketIo = useSelector((state: RootState) => state.basic.socketIo);
  const isConnected = useSelector(
    (state: RootState) => state.basic.isSocketConnected
  );

  useEffect(() => {
    if (!socketIo || !isConnected) {
      return;
    }

    // Add event listener
    socketIo.on(eventName, handler);

    // Cleanup
    return () => {
      socketIo.off(eventName, handler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socketIo, isConnected, eventName, ...dependencies]);
};

/**
 * Custom hook to get socket instance and connection status
 * @returns Object containing socket, connection status, and emit function
 *
 * @example
 * ```tsx
 * const { socket, isConnected, emit } = useSocket();
 *
 * const sendMessage = () => {
 *   if (isConnected) {
 *     emit('send_message', { text: 'Hello' });
 *   }
 * };
 * ```
 */
export const useSocket = () => {
  const socketIo = useSelector((state: RootState) => state.basic.socketIo);
  const isConnected = useSelector(
    (state: RootState) => state.basic.isSocketConnected
  );
  const isAgentAvailable = useSelector(
    (state: RootState) => state.basic.isAgentAvailable
  );

  const emit = (eventName: string, data?: any) => {
    if (!socketIo || !isConnected) {
      console.warn(`Cannot emit ${eventName}: Socket not connected`);

      return;
    }

    socketIo.emit(eventName, data);
  };

  const request = (url: string, callback: (data: any, jwr: any) => void) => {
    if (!socketIo || !isConnected) {
      console.warn(`Cannot make request to ${url}: Socket not connected`);

      return;
    }

    socketIo.get(url, callback);
  };

  return {
    socket: socketIo,
    isConnected,
    isAgentAvailable,
    emit,
    request,
  };
};
