import { describe, it, expect } from 'vitest';
import { getQuizEmbedLink, getQuizIframeCode } from './quiz-embed';

describe('quiz embedding', () => {
  it('uses the embed route and retains the shared identifier and quiz settings', () => {
    expect(getQuizEmbedLink('https://www.jsonquizzz.site/practice/AbCdEf1234567890?shuffle=true&shuffleOptions=true'))
      .toBe('https://www.jsonquizzz.site/embed/AbCdEf1234567890?shuffle=true&shuffleOptions=true');
  });
  it('keeps embed links on the creator’s current host', () => {
    expect(getQuizEmbedLink('https://jsonquizzz.lovable.app/practice/AbCdEf1234567890'))
      .toBe('https://jsonquizzz.lovable.app/embed/AbCdEf1234567890');
  });
  it('escapes attribute delimiters in iframe URLs', () => {
    expect(getQuizIframeCode('https://example.test/embed/id?x="<>&'))
      .toContain('src="https://example.test/embed/id?x=&quot;&lt;&gt;&amp;"');
  });
});