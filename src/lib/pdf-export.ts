// PDF Export Utility for Quiz Results
// Creates a printable/downloadable PDF using browser print functionality

import type { QuizResult } from '@/types/quiz';
import type { QuizAnalytics } from '@/hooks/useQuizAnalytics';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
export interface PDFExportOptions {
  results: QuizResult;
  analytics?: QuizAnalytics | null;
  studentName?: string;
  includeAnalytics?: boolean;
  includeDetailedBreakdown?: boolean;
}

function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
}

function getGrade(percentage: number): { grade: string; color: string } {
  if (percentage >= 90) return { grade: 'A', color: '#16a34a' };
  if (percentage >= 80) return { grade: 'B', color: '#22c55e' };
  if (percentage >= 70) return { grade: 'C', color: '#eab308' };
  if (percentage >= 60) return { grade: 'D', color: '#f97316' };
  return { grade: 'F', color: '#dc2626' };
}

function getPerformanceLevel(percentage: number): string {
  if (percentage >= 90) return 'Excellent';
  if (percentage >= 80) return 'Very Good';
  if (percentage >= 70) return 'Good';
  if (percentage >= 60) return 'Satisfactory';
  if (percentage >= 50) return 'Needs Improvement';
  return 'Requires Significant Review';
}

function getStudyRecommendations(results: QuizResult, analytics?: QuizAnalytics | null): string[] {
  const recommendations: string[] = [];
  const percentage = (results.earnedPoints / results.totalPoints) * 100;
  
  // Based on overall score
  if (percentage < 60) {
    recommendations.push('📚 Review all core concepts before attempting again');
    recommendations.push('🔄 Practice with easier questions first to build confidence');
  } else if (percentage < 80) {
    recommendations.push('📝 Focus on the sections where you lost the most points');
    recommendations.push('⏰ Take your time reading each question carefully');
  }
  
  // Based on section performance
  results.sections.forEach(section => {
    const sectionPercentage = (section.earnedPoints / section.totalPoints) * 100;
    if (sectionPercentage < 50) {
      recommendations.push(`⚠️ Review "${section.sectionTitle}" - needs significant improvement`);
    } else if (sectionPercentage < 70) {
      recommendations.push(`📖 Practice more "${section.sectionTitle}" questions`);
    }
  });
  
  // Based on analytics
  if (analytics) {
    const avgTimePerQuestion = analytics.averageTimePerQuestion / 1000; // in seconds
    if (avgTimePerQuestion < 10) {
      recommendations.push('🐢 Slow down - rushing may cause careless mistakes');
    } else if (avgTimePerQuestion > 120) {
      recommendations.push('⚡ Work on speed - practice similar questions to improve time');
    }
    
    if (analytics.correctAnswers === 0) {
      recommendations.push('💪 Don\'t give up! Every expert was once a beginner');
    }
  }
  
  // Limit to 5 recommendations
  return recommendations.slice(0, 5);
}

export function generatePDFContent(options: PDFExportOptions): string {
  const { results, analytics, studentName, includeAnalytics = true, includeDetailedBreakdown = true } = options;
  const percentage = Math.round((results.earnedPoints / results.totalPoints) * 100);
  const { grade, color } = getGrade(percentage);
  const performanceLevel = getPerformanceLevel(percentage);
  const recommendations = getStudyRecommendations(results, analytics);
  const currentDate = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Quiz Results - ${escapeHtml(results.quizTitle)}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #1f2937;
      padding: 40px;
      max-width: 800px;
      margin: 0 auto;
    }
    
    .header {
      text-align: center;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 3px solid #e5e7eb;
    }
    
    .logo {
      font-size: 28px;
      font-weight: bold;
      color: #6366f1;
      margin-bottom: 10px;
    }
    
    .quiz-title {
      font-size: 24px;
      color: #374151;
      margin-bottom: 5px;
    }
    
    .date {
      color: #6b7280;
      font-size: 14px;
    }
    
    .student-name {
      margin-top: 10px;
      font-size: 18px;
      color: #374151;
    }
    
    .score-card {
      background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
      border-radius: 16px;
      padding: 30px;
      margin-bottom: 30px;
      text-align: center;
    }
    
    .grade {
      font-size: 80px;
      font-weight: bold;
      color: ${color};
      line-height: 1;
    }
    
    .percentage {
      font-size: 36px;
      color: #374151;
      margin-top: 10px;
    }
    
    .performance-level {
      font-size: 18px;
      color: #6b7280;
      margin-top: 5px;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 15px;
      margin-bottom: 30px;
    }
    
    .stat-card {
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      padding: 15px;
      text-align: center;
    }
    
    .stat-value {
      font-size: 24px;
      font-weight: bold;
      color: #1f2937;
    }
    
    .stat-label {
      font-size: 12px;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .stat-value.correct { color: #16a34a; }
    .stat-value.incorrect { color: #dc2626; }
    .stat-value.primary { color: #6366f1; }
    
    .section {
      margin-bottom: 25px;
    }
    
    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: #1f2937;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 2px solid #e5e7eb;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .section-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      background: #f9fafb;
      border-radius: 8px;
      margin-bottom: 8px;
    }
    
    .section-item-name {
      font-weight: 500;
    }
    
    .section-item-score {
      font-weight: 600;
      color: #374151;
    }
    
    .section-item-stats {
      display: flex;
      gap: 15px;
      font-size: 14px;
    }
    
    .recommendations {
      background: #fef3c7;
      border: 1px solid #fcd34d;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 30px;
    }
    
    .recommendations h3 {
      color: #92400e;
      margin-bottom: 15px;
    }
    
    .recommendations ul {
      list-style: none;
    }
    
    .recommendations li {
      padding: 8px 0;
      color: #78350f;
      border-bottom: 1px dashed #fcd34d;
    }
    
    .recommendations li:last-child {
      border-bottom: none;
    }
    
    .analytics-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 15px;
      margin-bottom: 20px;
    }
    
    .question-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    
    .question-table th,
    .question-table td {
      padding: 10px;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }
    
    .question-table th {
      background: #f3f4f6;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      color: #6b7280;
    }
    
    .correct-indicator { color: #16a34a; }
    .incorrect-indicator { color: #dc2626; }
    
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #e5e7eb;
      text-align: center;
      color: #6b7280;
      font-size: 12px;
    }
    
    @media print {
      body { padding: 20px; }
      .page-break { page-break-before: always; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">📝 JsonQuizzz</div>
    <h1 class="quiz-title">${escapeHtml(results.quizTitle)}</h1>
    <div class="date">${escapeHtml(currentDate)}</div>
    ${studentName ? `<div class="student-name">Student: <strong>${escapeHtml(studentName)}</strong></div>` : ''}
  </div>
  
  <div class="score-card">
    <div class="grade">${grade}</div>
    <div class="percentage">${percentage}%</div>
    <div class="performance-level">${performanceLevel}</div>
  </div>
  
  <div class="stats-grid">
    <div class="stat-card">
      <div class="stat-value primary">${results.earnedPoints}/${results.totalPoints}</div>
      <div class="stat-label">Points</div>
    </div>
    <div class="stat-card">
      <div class="stat-value correct">${results.correctCount}</div>
      <div class="stat-label">Correct</div>
    </div>
    <div class="stat-card">
      <div class="stat-value incorrect">${results.incorrectCount}</div>
      <div class="stat-label">Incorrect</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${analytics ? formatTime(analytics.totalTimeSpent) : 'N/A'}</div>
      <div class="stat-label">Total Time</div>
    </div>
  </div>
  
  ${recommendations.length > 0 ? `
  <div class="recommendations">
    <h3>📚 Study Recommendations</h3>
    <ul>
      ${recommendations.map(rec => `<li>${escapeHtml(rec)}</li>`).join('')}
    </ul>
  </div>
  ` : ''}
  
  ${includeDetailedBreakdown ? `
  <div class="section">
    <h3 class="section-title">📊 Section Breakdown</h3>
    ${results.sections.map(section => {
      const sectionPercentage = Math.round((section.earnedPoints / section.totalPoints) * 100);
      return `
      <div class="section-item">
        <div>
          <div class="section-item-name">${escapeHtml(section.sectionTitle)}</div>
          <div class="section-item-stats">
            <span class="correct-indicator">✓ ${section.correctCount}</span>
            <span class="incorrect-indicator">✗ ${section.incorrectCount}</span>
          </div>
        </div>
        <div class="section-item-score">${section.earnedPoints}/${section.totalPoints} (${sectionPercentage}%)</div>
      </div>
      `;
    }).join('')}
  </div>
  ` : ''}
  
  ${includeAnalytics && analytics ? `
  <div class="section page-break">
    <h3 class="section-title">⏱️ Time Analysis</h3>
    <div class="analytics-grid">
      <div class="stat-card">
        <div class="stat-value">${formatTime(analytics.averageTimePerQuestion)}</div>
        <div class="stat-label">Avg per Question</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${analytics.completionRate.toFixed(0)}%</div>
        <div class="stat-label">Completion Rate</div>
      </div>
    </div>
    
    ${analytics.questionsAnalytics.size > 0 ? `
    <table class="question-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Status</th>
          <th>Points</th>
          <th>Time Spent</th>
        </tr>
      </thead>
      <tbody>
        ${Array.from(analytics.questionsAnalytics.entries()).map(([id, qa], index) => `
        <tr>
          <td>Q${index + 1}</td>
          <td class="${qa.isCorrect ? 'correct-indicator' : 'incorrect-indicator'}">
            ${qa.isCorrect ? '✓ Correct' : '✗ Incorrect'}
          </td>
          <td>${qa.pointsEarned}/${qa.maxPoints}</td>
          <td>${formatTime(qa.timeSpent)}</td>
        </tr>
        `).join('')}
      </tbody>
    </table>
    ` : ''}
  </div>
  ` : ''}
  
  <div class="footer">
    <p>Generated by JsonQuizzz | jsonquizzz.lovable.app</p>
    <p>Keep learning, keep growing! 🚀</p>
  </div>
</body>
</html>
  `;
}

export function exportToPDF(options: PDFExportOptions): void {
  const content = generatePDFContent(options);
  
  // Open in new window and trigger print
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(content);
    printWindow.document.close();
    
    // Wait for content to load then print
    printWindow.onload = () => {
      printWindow.print();
    };
  }
}

export function downloadAsPDF(options: PDFExportOptions): void {
  const content = generatePDFContent(options);
  
  // Create blob and download
  const blob = new Blob([content], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${options.results.quizTitle.replace(/[^a-z0-9]/gi, '_')}_results.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
