/**
 * Brief Export Utilities
 * 
 * Funkcje do eksportu briefu jako PDF i kopiowania do schowka.
 */

import { Order } from '../types/core';
import { copyToClipboard } from './clipboardHelper';

/**
 * Generate brief content as formatted text (markdown-style)
 */
export function generateBriefText(order: Order): string {
  const brief = order.brief;

  if (!brief) {
    return `
BRIEF PROJEKTU - NIE UZUPEŁNIONY
=====================================

Projekt: ${order.packageName}
ID zamówienia: ${order.orderNumber || order.id}
Klient: ${order.clientName}
${order.brandId ? `Marka: ${order.brandId}` : ''}

⚠️ Brief nie został jeszcze uzupełniony przez klienta.

Aby kontynuować produkcję, potrzebujemy następujących informacji:
- Cel filmu
- Grupa docelowa
- Główne komunikaty
- Kanały dystrybucji
- Styl wizualny / referencje
- Format i specyfikacje techniczne
    `.trim();
  }

  return `
BRIEF PROJEKTU
=====================================

PODSTAWOWE INFORMACJE
---------------------
Projekt: ${order.packageName}
ID zamówienia: ${order.orderNumber || order.id}
Klient: ${order.clientName}
${order.brandId ? `Marka: ${order.brandId}` : ''}
Data utworzenia: ${new Date(order.createdAt).toLocaleDateString('pl-PL')}
Kompletność briefu: ${brief.completenessScore || 0}%

CEL FILMU
---------
${brief.goal || '(nie podano)'}

GRUPA DOCELOWA
--------------
${brief.targetAudience || '(nie podano)'}

GŁÓWNE KOMUNIKATY
-----------------
${brief.keyMessages || '(nie podano)'}

CALL TO ACTION
--------------
${brief.callToAction || '(nie podano)'}

KANAŁY DYSTRYBUCJI
------------------
${brief.distributionChannels?.join(', ') || '(nie podano)'}

STYL WIZUALNY
-------------
Preferowany styl: ${brief.visualStyle || '(nie podano)'}
Vibe / atmosfera: ${brief.vibe || '(nie podano)'}
Referencje: ${brief.references?.join(', ') || '(nie podano)'}

FORMAT I SPECYFIKACJE
---------------------
Format: ${brief.format || '(nie podano)'}
Długość: ${brief.duration || '(nie podano)'}
Aspect ratio: ${brief.aspectRatio || '16:9 (domyślnie)'}
Social media cuty: ${brief.socialCuts ? 'Tak' : 'Nie'}

DODATKOWE WYMAGANIA
-------------------
Język: ${brief.language || 'Polski'}
Napisy: ${brief.subtitles ? 'Tak' : 'Nie'}
Muzyka: ${brief.musicPreferences || '(nie podano)'}

NOTATKI KLIENTA
---------------
${brief.clientNotes || '(brak dodatkowych notatek)'}

HARMONOGRAM
-----------
Data zdjęć: ${order.date ? new Date(order.date).toLocaleDateString('pl-PL') : '(nie ustalono)'}
Przewidywana dostawa: ${order.expectedEndDate ? new Date(order.expectedEndDate).toLocaleDateString('pl-PL') : '(nie ustalono)'}

=====================================
Wygenerowano: ${new Date().toLocaleString('pl-PL')}
  `.trim();
}

/**
 * Copy brief to clipboard
 */
export async function copyBriefToClipboard(order: Order): Promise<boolean> {
  const briefText = generateBriefText(order);
  return await copyToClipboard(briefText);
}

/**
 * Generate PDF from brief
 * 
 * Note: This is a mock implementation. In production, you would use a library
 * like jsPDF or call a backend API to generate the PDF.
 */
export function generateBriefPDF(order: Order): void {
  const brief = order.brief;
  const briefText = generateBriefText(order);

  // Create a simple HTML document for printing
  const printWindow = window.open('', '_blank');
  
  if (!printWindow) {
    alert('Zablokowano wyskakujące okno. Zezwól na wyskakujące okna, aby pobrać PDF.');
    return;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="pl">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Brief - ${order.packageName}</title>
      <style>
        @page {
          size: A4;
          margin: 2cm;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }
        
        h1 {
          color: #e63946;
          border-bottom: 3px solid #e63946;
          padding-bottom: 10px;
          margin-bottom: 30px;
        }
        
        h2 {
          color: #457b9d;
          margin-top: 30px;
          margin-bottom: 15px;
          padding-bottom: 5px;
          border-bottom: 1px solid #ddd;
        }
        
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 30px;
          border-radius: 10px;
          margin-bottom: 30px;
        }
        
        .header h1 {
          color: white;
          border: none;
          margin: 0;
          padding: 0;
        }
        
        .meta {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 5px;
          margin-bottom: 20px;
        }
        
        .meta-item {
          margin-bottom: 8px;
        }
        
        .meta-label {
          font-weight: 600;
          color: #495057;
          display: inline-block;
          min-width: 150px;
        }
        
        .section {
          margin-bottom: 25px;
        }
        
        .section-title {
          font-weight: 600;
          color: #457b9d;
          margin-bottom: 10px;
          font-size: 1.1em;
        }
        
        .section-content {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 5px;
          white-space: pre-wrap;
        }
        
        .empty {
          color: #6c757d;
          font-style: italic;
        }
        
        .completeness-badge {
          display: inline-block;
          padding: 5px 15px;
          border-radius: 20px;
          font-weight: 600;
          font-size: 0.9em;
        }
        
        .completeness-high {
          background: #d4edda;
          color: #155724;
        }
        
        .completeness-medium {
          background: #fff3cd;
          color: #856404;
        }
        
        .completeness-low {
          background: #f8d7da;
          color: #721c24;
        }
        
        .footer {
          margin-top: 50px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          text-align: center;
          color: #6c757d;
          font-size: 0.9em;
        }
        
        @media print {
          body {
            padding: 0;
          }
          
          .no-print {
            display: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>BRIEF PROJEKTU</h1>
        <p style="margin: 10px 0 0 0; opacity: 0.9;">${order.packageName}</p>
      </div>
      
      <div class="meta">
        <div class="meta-item">
          <span class="meta-label">ID zamówienia:</span>
          <span>${order.orderNumber || order.id}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Klient:</span>
          <span>${order.clientName}</span>
        </div>
        ${order.brandId ? `
        <div class="meta-item">
          <span class="meta-label">Marka:</span>
          <span>${order.brandId}</span>
        </div>
        ` : ''}
        <div class="meta-item">
          <span class="meta-label">Data utworzenia:</span>
          <span>${new Date(order.createdAt).toLocaleDateString('pl-PL')}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Kompletność briefu:</span>
          <span class="completeness-badge ${
            (brief?.completenessScore || 0) >= 70 ? 'completeness-high' :
            (brief?.completenessScore || 0) >= 40 ? 'completeness-medium' :
            'completeness-low'
          }">${brief?.completenessScore || 0}%</span>
        </div>
      </div>

      ${!brief ? `
        <div class="section">
          <div class="section-content" style="background: #f8d7da; color: #721c24;">
            <strong>⚠️ Brief nie został jeszcze uzupełniony przez klienta.</strong>
            <p style="margin-top: 10px;">
              Aby kontynuować produkcję, potrzebujemy następujących informacji:<br>
              • Cel filmu<br>
              • Grupa docelowa<br>
              • Główne komunikaty<br>
              • Kanały dystrybucji<br>
              • Styl wizualny / referencje<br>
              • Format i specyfikacje techniczne
            </p>
          </div>
        </div>
      ` : `
        <div class="section">
          <div class="section-title">Cel filmu</div>
          <div class="section-content ${!brief.goal ? 'empty' : ''}">
            ${brief.goal || '(nie podano)'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Grupa docelowa</div>
          <div class="section-content ${!brief.targetAudience ? 'empty' : ''}">
            ${brief.targetAudience || '(nie podano)'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Główne komunikaty</div>
          <div class="section-content ${!brief.keyMessages ? 'empty' : ''}">
            ${brief.keyMessages || '(nie podano)'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Call to Action</div>
          <div class="section-content ${!brief.callToAction ? 'empty' : ''}">
            ${brief.callToAction || '(nie podano)'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Kanały dystrybucji</div>
          <div class="section-content ${!brief.distributionChannels?.length ? 'empty' : ''}">
            ${brief.distributionChannels?.join(', ') || '(nie podano)'}
          </div>
        </div>

        <h2>Styl wizualny</h2>

        <div class="section">
          <div class="section-title">Preferowany styl</div>
          <div class="section-content ${!brief.visualStyle ? 'empty' : ''}">
            ${brief.visualStyle || '(nie podano)'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Vibe / atmosfera</div>
          <div class="section-content ${!brief.vibe ? 'empty' : ''}">
            ${brief.vibe || '(nie podano)'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Referencje</div>
          <div class="section-content ${!brief.references?.length ? 'empty' : ''}">
            ${brief.references?.join(', ') || '(nie podano)'}
          </div>
        </div>

        <h2>Format i specyfikacje</h2>

        <div class="section">
          <div class="section-title">Format</div>
          <div class="section-content ${!brief.format ? 'empty' : ''}">
            ${brief.format || '(nie podano)'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Długość</div>
          <div class="section-content ${!brief.duration ? 'empty' : ''}">
            ${brief.duration || '(nie podano)'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Aspect ratio</div>
          <div class="section-content">
            ${brief.aspectRatio || '16:9 (domyślnie)'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Social media cuty</div>
          <div class="section-content">
            ${brief.socialCuts ? 'Tak' : 'Nie'}
          </div>
        </div>

        <h2>Dodatkowe wymagania</h2>

        <div class="section">
          <div class="section-title">Język</div>
          <div class="section-content">
            ${brief.language || 'Polski'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Napisy</div>
          <div class="section-content">
            ${brief.subtitles ? 'Tak' : 'Nie'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Muzyka</div>
          <div class="section-content ${!brief.musicPreferences ? 'empty' : ''}">
            ${brief.musicPreferences || '(nie podano)'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Notatki klienta</div>
          <div class="section-content ${!brief.clientNotes ? 'empty' : ''}">
            ${brief.clientNotes || '(brak dodatkowych notatek)'}
          </div>
        </div>

        <h2>Harmonogram</h2>

        <div class="section">
          <div class="section-title">Data zdjęć</div>
          <div class="section-content ${!order.date ? 'empty' : ''}">
            ${order.date ? new Date(order.date).toLocaleDateString('pl-PL') : '(nie ustalono)'}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Przewidywana dostawa</div>
          <div class="section-content ${!order.expectedEndDate ? 'empty' : ''}">
            ${order.expectedEndDate ? new Date(order.expectedEndDate).toLocaleDateString('pl-PL') : '(nie ustalono)'}
          </div>
        </div>
      `}

      <div class="footer">
        <p>Wygenerowano: ${new Date().toLocaleString('pl-PL')}</p>
        <p style="margin-top: 5px;">HITRO - Uber Eats dla produkcji filmowej</p>
      </div>

      <div class="no-print" style="text-align: center; margin-top: 30px;">
        <button 
          onclick="window.print()" 
          style="background: #e63946; color: white; border: none; padding: 12px 30px; border-radius: 5px; cursor: pointer; font-size: 1em;"
        >
          Drukuj / Zapisz jako PDF
        </button>
        <button 
          onclick="window.close()" 
          style="background: #6c757d; color: white; border: none; padding: 12px 30px; border-radius: 5px; cursor: pointer; font-size: 1em; margin-left: 10px;"
        >
          Zamknij
        </button>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
