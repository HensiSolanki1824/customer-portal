export const formatFileSize = (sizeInKB: number) => {
  if (sizeInKB >= 1024) {
    return `${(sizeInKB / 1024).toFixed(0)} Mb`;
  }

  return `${sizeInKB} KB`;
};
