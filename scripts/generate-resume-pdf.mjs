import {mkdir} from 'node:fs/promises';
import {dirname, resolve} from 'node:path';
import {chromium} from 'playwright';

const resumeUrl = process.env.RESUME_URL;

if (!resumeUrl) {
  throw new Error('Set RESUME_URL to the resume page URL before generating the PDF.');
}

const outputPath = resolve('build/files/Matt-Dobbin-Resume.pdf');
await mkdir(dirname(outputPath), {recursive: true});

const browser = await chromium.launch();

try {
  const page = await browser.newPage();
  const response = await page.goto(resumeUrl, {waitUntil: 'networkidle'});

  if (!response?.ok()) {
    throw new Error(`Could not load resume page: ${response?.status() ?? 'no response'}`);
  }

  await page.pdf({
    path: outputPath,
    format: 'Letter',
    printBackground: true,
    preferCSSPageSize: true,
  });

  console.log(`Generated ${outputPath}`);
} finally {
  await browser.close();
}