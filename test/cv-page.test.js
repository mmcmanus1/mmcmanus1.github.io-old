const assert = require('assert');
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

describe('CV Page', function () {
  let $;

  before(function () {
    // Build the site first if _site doesn't exist
    const sitePath = path.join(__dirname, '..', '_site', 'cv', 'index.html');
    if (!fs.existsSync(sitePath)) {
      throw new Error(
        'Site not built. Run "bundle exec jekyll build" first to generate _site/'
      );
    }
    const html = fs.readFileSync(sitePath, 'utf8');
    $ = cheerio.load(html);
  });

  describe('PDF Embed', function () {
    it('should have an object element for PDF embedding', function () {
      const pdfObject = $('object[type="application/pdf"]');
      assert.strictEqual(
        pdfObject.length,
        1,
        'Expected exactly one PDF object element'
      );
    });

    it('should reference the correct PDF URL', function () {
      const pdfObject = $('object[type="application/pdf"]');
      const dataUrl = pdfObject.attr('data');
      assert.ok(dataUrl, 'Object element should have a data attribute');
      assert.ok(
        dataUrl.includes('matt-mcmanus-resume'),
        'PDF URL should reference the resume file'
      );
    });

    it('should have fallback content with download link', function () {
      const pdfObject = $('object[type="application/pdf"]');
      const objectHtml = $.html(pdfObject);
      assert.ok(
        objectHtml.includes('Download'),
        'Fallback should mention downloading the PDF'
      );
      assert.ok(
        objectHtml.includes('href=') && objectHtml.includes('resume'),
        'Fallback should contain a download link to resume'
      );
    });
  });

  describe('CV Container', function () {
    it('should have the cv-container div', function () {
      const container = $('.cv-container');
      assert.strictEqual(
        container.length,
        1,
        'Expected exactly one cv-container'
      );
    });

    it('should have download buttons', function () {
      const downloadBtn = $('.download-btn');
      assert.ok(downloadBtn.length >= 1, 'Expected at least one download button');
    });

    it('should have a GitHub link button', function () {
      const githubBtn = $('.github-btn');
      assert.strictEqual(
        githubBtn.length,
        1,
        'Expected exactly one GitHub button'
      );
      assert.ok(
        githubBtn.attr('href').includes('github.com'),
        'GitHub button should link to GitHub'
      );
    });
  });

  describe('NOT using Google Docs Viewer', function () {
    it('should NOT reference docs.google.com', function () {
      const html = $.html();
      assert.ok(
        !html.includes('docs.google.com'),
        'Should not reference Google Docs Viewer'
      );
    });
  });
});
