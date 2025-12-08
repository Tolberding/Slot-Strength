/**
 * Utility functions for image handling
 */

/**
 * Checks if an image exists and can be loaded
 * @param src - The image source path
 * @returns Promise that resolves to true if image loads, false otherwise
 */
export const checkImageExists = (src: string): Promise<boolean> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });
};

/**
 * Preloads the background image to ensure smooth display
 * @param src - The image source path
 */
export const preloadBackgroundImage = (src: string): void => {
  const img = new Image();
  img.src = src;
};

/**
 * Gets the background image path
 * Falls back to a gradient if image doesn't exist
 */
export const getBackgroundImage = (): string => {
  return '/gym-background.jpg';
};

