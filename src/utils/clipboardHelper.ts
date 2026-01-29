/**
 * Clipboard Helper Utility
 * 
 * Universal clipboard copy function with fallback for environments
 * where Clipboard API is blocked (no HTTPS, iframe, permissions policy)
 */

/**
 * Copy text to clipboard with automatic fallback
 * @param text - Text to copy
 * @returns Promise<boolean> - true if successful, false otherwise
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  // Try modern Clipboard API first (requires HTTPS or localhost)
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      // Clipboard API blocked - fall through to legacy method
      console.warn('Clipboard API blocked, using fallback method');
    }
  }

  // Fallback: Legacy execCommand method (works without HTTPS)
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    
    // Make textarea invisible but functional
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '0';
    textArea.style.opacity = '0';
    
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    // Try to copy
    const success = document.execCommand('copy');
    
    // Clean up
    document.body.removeChild(textArea);
    
    if (!success) {
      console.error('execCommand copy failed');
    }
    
    return success;
  } catch (fallbackError) {
    console.error('Fallback clipboard copy failed:', fallbackError);
    return false;
  }
}
