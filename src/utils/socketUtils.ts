/**
 * Utility function to dynamically load JavaScript from CDN
 * @param url - The CDN URL to load
 * @param globalVars - Array of global variable names to check for successful load
 * @returns Promise that resolves with the loaded global objects
 */
export const fetchJsFromCDN = (
  url: string,
  globalVars: string[]
): Promise<any[]> =>
  new Promise((resolve, reject) => {
    // Check if already loaded
    const allLoaded = globalVars.every((varName) => (window as any)[varName]);

    if (allLoaded) {
      resolve(globalVars.map((varName) => (window as any)[varName]));

      return;
    }

    // Create script element
    const script = document.createElement('script');

    script.src = url;
    script.async = true;

    script.onload = () => {
      // Reduced wait time for faster script initialization (50ms instead of 100ms)
      setTimeout(() => {
        const loadedVars = globalVars.map(
          (varName) => (window as any)[varName]
        );
        const allPresent = loadedVars.every((v) => v !== undefined);

        if (allPresent) {
          resolve(loadedVars);
        } else {
          reject(
            new Error(
              `Failed to load global variables: ${globalVars.join(', ')}`
            )
          );
        }
      }, 50);
    };

    script.onerror = () => {
      reject(new Error(`Failed to load script from ${url}`));
    };

    // Add to document
    document.head.appendChild(script);
  });
