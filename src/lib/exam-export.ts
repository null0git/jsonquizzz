// Exam-style printable export (PDF via print + DOCX via Word-readable HTML)
import type { Quiz, Question, Section } from '@/types/quiz';

function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface ExamOptions {
  quiz: Quiz;
  includeAnswerKey?: boolean;
  studentNameField?: boolean;
}

function renderQuestion(q: Question, qNum: number, includeAnswerKey: boolean): string {
  const head = `<div class="q"><p class="q-title"><span class="q-num">${qNum}.</span> ${esc(q.question)} <span class="pts">(${q.points} pt${q.points !== 1 ? 's' : ''})</span></p>`;
  let body = '';
  let answer = '';

  switch (q.type) {
    case 'multiple_choice_single':
    case 'audio':
    case 'picture':
    case 'video':
    case 'graph_question': {
      const opts = (q as any).options as string[];
      body = `<ol class="opts" type="A">${opts.map(o => `<li><span class="bubble"></span> ${esc(o)}</li>`).join('')}</ol>`;
      answer = String((q as any).correctAnswer ?? '');
      break;
    }
    case 'multiple_choice_image': {
      const opts = (q as any).options as Array<{ id: string; imageUrl: string; altText: string }>;
      body = `<ol class="opts" type="A">${opts.map(o => `<li><span class="bubble"></span> ${esc(o.altText || o.id)}</li>`).join('')}</ol>`;
      answer = String((q as any).correctAnswer ?? '');
      break;
    }
    case 'multiple_choice_multiple': {
      const opts = (q as any).options as string[];
      body = `<p class="hint-text">Select all that apply:</p><ol class="opts" type="A">${opts.map(o => `<li><span class="box"></span> ${esc(o)}</li>`).join('')}</ol>`;
      answer = ((q as any).correctAnswers || []).join(', ');
      break;
    }
    case 'true_false': {
      body = `<ol class="opts" type="A"><li><span class="bubble"></span> True</li><li><span class="bubble"></span> False</li></ol>`;
      answer = (q as any).correctAnswer ? 'True' : 'False';
      break;
    }
    case 'numeric':
    case 'short_answer': {
      body = `<div class="answer-line"></div>`;
      answer = String((q as any).correctAnswer ?? ((q as any).correctAnswers || []).join(' / '));
      break;
    }
    case 'matching': {
      const pairs = (q as any).pairs as Record<string, string>;
      const lefts = Object.keys(pairs);
      const rights = Object.values(pairs).slice().sort(() => Math.random() - 0.5);
      body = `<table class="match-table"><thead><tr><th>Column A</th><th>Match</th><th>Column B</th></tr></thead><tbody>${
        lefts.map((l, i) => `<tr><td><b>${i + 1}.</b> ${esc(l)}</td><td class="match-cell">_____</td><td><b>${LETTERS[i]}.</b> ${esc(rights[i] ?? '')}</td></tr>`).join('')
      }</tbody></table>`;
      answer = lefts.map((l, i) => `${i + 1}→${LETTERS[rights.indexOf(pairs[l])] ?? '?'}`).join(', ');
      break;
    }
    case 'fill_in_blank':
    case 'word_bank': {
      const blanks = (q as any).blanks as Array<{ correctAnswer: string; options?: string[] }>;
      if (q.type === 'word_bank') {
        body += `<p class="word-bank"><b>Word Bank:</b> ${esc(((q as any).wordBank || []).join(' • '))}</p>`;
      }
      body += `<p>${blanks.map((_, i) => `____(${i + 1})____`).join(' ')}</p>`;
      answer = blanks.map((b, i) => `${i + 1}: ${b.correctAnswer}`).join(' | ');
      break;
    }
    case 'ordering': {
      const items = (q as any).items as string[];
      body = `<p class="hint-text">Number the items in correct order:</p><ol class="opts" type="1">${items.map(i => `<li>____ ${esc(i)}</li>`).join('')}</ol>`;
      answer = ((q as any).correctOrder || []).join(' → ');
      break;
    }
    case 'error_identification': {
      body = `<p><i>${esc((q as any).sentence)}</i></p><p>Error word: ______________ Correction: ______________</p>`;
      answer = `"${(q as any).errorWord}" → "${(q as any).correction}"`;
      break;
    }
    case 'highlight_word': {
      body = `<p class="hint-text">Circle the correct word(s):</p><p>${((q as any).words as string[]).map(w => `<span class="word-box">${esc(w)}</span>`).join(' ')}</p>`;
      answer = ((q as any).correctWords || []).join(', ');
      break;
    }
    case 'reading_comprehension':
    case 'multi_part': {
      if ((q as any).passage) body += `<div class="passage">${esc((q as any).passage)}</div>`;
      const subs = (q as any).subQuestions || [];
      body += subs.map((sq: any, i: number) => `<div class="sub-q"><p><b>${qNum}.${i + 1}</b> ${esc(sq.question)}</p>${sq.options ? `<ol class="opts" type="A">${sq.options.map((o: string) => `<li><span class="bubble"></span> ${esc(o)}</li>`).join('')}</ol>` : '<div class="answer-line"></div>'}</div>`).join('');
      answer = subs.map((sq: any, i: number) => `${qNum}.${i + 1}: ${sq.correctAnswer}`).join(' | ');
      break;
    }
    case 'crossword': {
      const clues = (q as any).clues || [];
      body = `<div><b>Across:</b><ul>${clues.filter((c: any) => c.direction === 'across').map((c: any) => `<li>${esc(c.clue)}</li>`).join('')}</ul><b>Down:</b><ul>${clues.filter((c: any) => c.direction === 'down').map((c: any) => `<li>${esc(c.clue)}</li>`).join('')}</ul></div>`;
      answer = clues.map((c: any) => `${c.direction}: ${c.answer}`).join(' | ');
      break;
    }
    default:
      body = `<div class="answer-line"></div>`;
  }

  const keyHTML = includeAnswerKey && answer ? `<p class="ans-key"><b>Answer:</b> ${esc(answer)}</p>` : '';
  return `${head}${body}${keyHTML}</div>`;
}

function renderSection(s: Section, startNum: number, includeAnswerKey: boolean): { html: string; count: number } {
  const html = `<section class="section"><h2>${esc(s.title)}</h2>${
    s.questions.map((q, i) => renderQuestion(q, startNum + i, includeAnswerKey)).join('')
  }</section>`;
  return { html, count: s.questions.length };
}

function buildHTML(opts: ExamOptions, forWord = false): string {
  const { quiz, includeAnswerKey = false, studentNameField = true } = opts;
  let n = 1;
  const sectionsHTML = quiz.sections.map(s => {
    const r = renderSection(s, n, includeAnswerKey);
    n += r.count;
    return r.html;
  }).join('');

  const totalPts = quiz.sections.reduce((t, s) => t + s.questions.reduce((a, q) => a + q.points, 0), 0);

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(quiz.title)}</title>
<style>
  @page { size: A4; margin: 1.5cm; }
  body { font-family: Georgia, 'Times New Roman', serif; color: #000; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.5; }
  .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 20px; }
  .header h1 { margin: 0 0 6px 0; font-size: 22px; }
  .header .meta { font-size: 12px; color: #444; }
  .student-info { margin: 16px 0 24px 0; display: flex; gap: 24px; flex-wrap: wrap; font-size: 13px; }
  .student-info span { border-bottom: 1px solid #000; min-width: 180px; padding: 2px 4px; display: inline-block; }
  .instructions { background: #f4f4f4; border-left: 4px solid #333; padding: 10px 14px; margin-bottom: 20px; font-size: 12px; }
  .section { margin-top: 24px; page-break-inside: avoid; }
  .section h2 { font-size: 16px; border-bottom: 1px solid #888; padding-bottom: 4px; margin: 18px 0 12px; }
  .q { margin: 12px 0 18px 0; page-break-inside: avoid; }
  .q-title { margin: 0 0 6px 0; font-size: 14px; }
  .q-num { font-weight: bold; }
  .pts { float: right; color: #555; font-size: 12px; font-style: italic; }
  .opts { margin: 6px 0 6px 24px; padding: 0; }
  .opts li { margin: 4px 0; list-style-position: outside; }
  .bubble { display: inline-block; width: 12px; height: 12px; border: 1.5px solid #000; border-radius: 50%; margin-right: 6px; vertical-align: middle; }
  .box { display: inline-block; width: 12px; height: 12px; border: 1.5px solid #000; margin-right: 6px; vertical-align: middle; }
  .answer-line { border-bottom: 1px solid #000; height: 22px; margin: 8px 0; }
  .match-table { width: 100%; border-collapse: collapse; margin: 6px 0; font-size: 13px; }
  .match-table th, .match-table td { border: 1px solid #333; padding: 6px 10px; text-align: left; vertical-align: top; }
  .match-table th { background: #eee; }
  .match-cell { width: 60px; text-align: center; font-family: monospace; }
  .word-box { display: inline-block; border: 1px solid #000; padding: 2px 8px; margin: 2px; }
  .word-bank { background: #f4f4f4; padding: 8px; border: 1px dashed #888; }
  .passage { background: #fafafa; padding: 10px; border-left: 3px solid #666; margin: 8px 0; font-style: italic; }
  .sub-q { margin: 10px 0 10px 16px; }
  .hint-text { font-size: 12px; color: #555; font-style: italic; margin: 4px 0; }
  .ans-key { background: #fffbe6; border-left: 3px solid #d4a017; padding: 4px 8px; font-size: 12px; margin-top: 4px; }
  .footer { text-align: center; font-size: 11px; color: #666; margin-top: 30px; border-top: 1px solid #ccc; padding-top: 8px; }
  @media print { .no-print { display: none; } body { padding: 0; } }
</style></head>
<body>
  <div class="header">
    <h1>${esc(quiz.title)}</h1>
    <div class="meta">Total Points: ${totalPts} • Sections: ${quiz.sections.length}${quiz.timer?.enabled ? ` • Time: ${Math.floor(quiz.timer.duration / 60)} min` : ''}</div>
  </div>
  ${studentNameField ? `<div class="student-info">
    <div>Name: <span>&nbsp;</span></div>
    <div>Date: <span>&nbsp;</span></div>
    <div>Score: <span>&nbsp;</span> / ${totalPts}</div>
  </div>` : ''}
  <div class="instructions">
    <b>Instructions:</b> Read each question carefully. Fill in the circle ● for single-answer questions, check ☐ all that apply for multi-select, and write clearly on the lines provided.
  </div>
  ${sectionsHTML}
  <div class="footer">— End of Exam —${includeAnswerKey ? ' (Answer Key Included)' : ''}</div>
</body></html>`;
}

export function printExam(opts: ExamOptions): void {
  const html = buildHTML(opts);
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(html);
  w.document.close();
  w.onload = () => w.print();
}

export function downloadExamHTML(opts: ExamOptions): void {
  const html = buildHTML(opts);
  const blob = new Blob([html], { type: 'text/html' });
  triggerDownload(blob, `${safe(opts.quiz.title)}_exam.html`);
}

export function downloadExamDocx(opts: ExamOptions): void {
  // Word opens HTML with .doc extension; use MS Word MIME type
  const html = buildHTML(opts, true);
  const wordHTML = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">${html.replace(/^<!DOCTYPE html>|<html>|<\/html>/g, '')}</html>`;
  const blob = new Blob(['\ufeff', wordHTML], { type: 'application/msword' });
  triggerDownload(blob, `${safe(opts.quiz.title)}_exam.doc`);
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function safe(s: string) {
  return s.replace(/[^a-z0-9]/gi, '_').slice(0, 60) || 'exam';
}
