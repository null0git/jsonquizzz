// Secure Quiz Storage System with 48-hour expiration
// Uses localStorage with encrypted-like unique IDs

const SHARED_QUIZZES_KEY = 'jsonquizzz_shared_quizzes';
const QUIZ_METADATA_KEY = 'jsonquizzz_quiz_metadata';

export interface StoredQuizMetadata {
  shareId: string;
  quizId: string;
  createdAt: number;
  lastAccessedAt: number;
  accessCount: number;
  expiresAt: number;
}

// Generate a secure 16-character alphanumeric ID
export function generateSecureShareId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => chars[byte % chars.length]).join('');
}

// Get the expiration time (48 hours from now)
function getExpirationTime(): number {
  return Date.now() + (48 * 60 * 60 * 1000); // 48 hours in milliseconds
}

// Clean up expired quizzes
export function cleanupExpiredQuizzes(): void {
  try {
    const metadata = getQuizMetadata();
    const now = Date.now();
    const expiredIds: string[] = [];

    Object.entries(metadata).forEach(([shareId, meta]) => {
      // Check if expired (48 hours since last access)
      if (now > meta.expiresAt) {
        expiredIds.push(shareId);
      }
    });

    if (expiredIds.length > 0) {
      // Remove expired quizzes
      const storedQuizzes = getStoredQuizzes();
      expiredIds.forEach(shareId => {
        delete storedQuizzes[shareId];
        delete metadata[shareId];
      });

      localStorage.setItem(SHARED_QUIZZES_KEY, JSON.stringify(storedQuizzes));
      localStorage.setItem(QUIZ_METADATA_KEY, JSON.stringify(metadata));
      
      console.log(`Cleaned up ${expiredIds.length} expired quiz(es)`);
    }
  } catch (e) {
    console.error('Error cleaning up expired quizzes:', e);
  }
}

// Get stored quizzes
function getStoredQuizzes(): Record<string, unknown> {
  try {
    const stored = localStorage.getItem(SHARED_QUIZZES_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

// Get quiz metadata
function getQuizMetadata(): Record<string, StoredQuizMetadata> {
  try {
    const stored = localStorage.getItem(QUIZ_METADATA_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

// Save a quiz for sharing (only called when user clicks Share)
export function saveQuizForSharing(quiz: unknown): { shareId: string; expiresAt: Date } {
  cleanupExpiredQuizzes(); // Clean up before saving new quiz
  
  const shareId = generateSecureShareId();
  const now = Date.now();
  const expiresAt = getExpirationTime();
  
  // Save quiz data
  const storedQuizzes = getStoredQuizzes();
  storedQuizzes[shareId] = quiz;
  localStorage.setItem(SHARED_QUIZZES_KEY, JSON.stringify(storedQuizzes));
  
  // Save metadata
  const metadata = getQuizMetadata();
  metadata[shareId] = {
    shareId,
    quizId: (quiz as { quizId?: string })?.quizId || 'unknown',
    createdAt: now,
    lastAccessedAt: now,
    accessCount: 0,
    expiresAt,
  };
  localStorage.setItem(QUIZ_METADATA_KEY, JSON.stringify(metadata));
  
  return { shareId, expiresAt: new Date(expiresAt) };
}

// Load a shared quiz by shareId
export function loadSharedQuiz(shareId: string): { quiz: unknown; metadata: StoredQuizMetadata } | null {
  cleanupExpiredQuizzes(); // Clean up expired quizzes first
  
  try {
    const storedQuizzes = getStoredQuizzes();
    const metadata = getQuizMetadata();
    
    const quiz = storedQuizzes[shareId];
    const meta = metadata[shareId];
    
    if (!quiz || !meta) {
      return null;
    }
    
    // Check if expired
    if (Date.now() > meta.expiresAt) {
      // Clean up this specific quiz
      delete storedQuizzes[shareId];
      delete metadata[shareId];
      localStorage.setItem(SHARED_QUIZZES_KEY, JSON.stringify(storedQuizzes));
      localStorage.setItem(QUIZ_METADATA_KEY, JSON.stringify(metadata));
      return null;
    }
    
    // Update access time and count (extends expiration by 48 hours from last access)
    meta.lastAccessedAt = Date.now();
    meta.expiresAt = getExpirationTime();
    meta.accessCount++;
    metadata[shareId] = meta;
    localStorage.setItem(QUIZ_METADATA_KEY, JSON.stringify(metadata));
    
    return { quiz, metadata: meta };
  } catch (e) {
    console.error('Error loading shared quiz:', e);
    return null;
  }
}

// Get quiz metadata by shareId
export function getQuizMetadataById(shareId: string): StoredQuizMetadata | null {
  const metadata = getQuizMetadata();
  return metadata[shareId] || null;
}

// Get all shared quizzes (for admin/analytics purposes)
export function getAllSharedQuizzes(): StoredQuizMetadata[] {
  cleanupExpiredQuizzes();
  const metadata = getQuizMetadata();
  return Object.values(metadata);
}

// Delete a shared quiz
export function deleteSharedQuiz(shareId: string): boolean {
  try {
    const storedQuizzes = getStoredQuizzes();
    const metadata = getQuizMetadata();
    
    if (storedQuizzes[shareId]) {
      delete storedQuizzes[shareId];
      delete metadata[shareId];
      localStorage.setItem(SHARED_QUIZZES_KEY, JSON.stringify(storedQuizzes));
      localStorage.setItem(QUIZ_METADATA_KEY, JSON.stringify(metadata));
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

// Format time remaining until expiration
export function getTimeUntilExpiration(expiresAt: number): string {
  const now = Date.now();
  const remaining = expiresAt - now;
  
  if (remaining <= 0) return 'Expired';
  
  const hours = Math.floor(remaining / (60 * 60 * 1000));
  const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}
