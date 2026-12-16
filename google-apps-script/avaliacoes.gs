/**
 * ==========================================================================
 * NATÁLIA VITORINO — API DE AVALIAÇÕES (GOOGLE APPS SCRIPT + GOOGLE PLANILHAS)
 * ==========================================================================
 * Como ativar em 2 minutos (100% gratuito):
 * 1. Acesse https://sheets.google.com logado na conta nataliaterapeutacorporal@gmail.com
 * 2. Crie uma planilha nova chamada: "Avaliacoes - Natalia Vitorino"
 * 3. No menu superior da planilha, clique em: Extensões -> Apps Script
 * 4. Apague o código padrão e cole TODO este arquivo lá dentro. Clique em Salvar.
 * 5. Clique em: Implantar -> Nova implantação -> Tipo: "App da Web"
 *    - Executar como: "Eu (nataliaterapeutacorporal@gmail.com)"
 *    - Quem pode acessar: "Qualquer pessoa"
 * 6. Clique em "Implantar", autorize o acesso e copie a URL gerada (termina em /exec).
 * 7. Cole essa URL em SITE_CONFIG.reviewsApiUrl no arquivo script.js do site!
 * ==========================================================================
 */

const SHEET_NAME = 'Avaliacoes';

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['Data', 'Nome', 'Servico', 'Estrelas', 'Comentario', 'Status']);
    sheet.getRange(1, 1, 1, 6).setFontWeight('bold');
  }
  return sheet;
}

function doGet() {
  try {
    const sheet = getOrCreateSheet();
    const values = sheet.getDataRange().getValues();
    const reviews = [];

    for (let i = 1; i < values.length; i++) {
      const [dateVal, name, service, rating, comment, status] = values[i];
      const normalizedStatus = String(status || 'Aprovado').trim().toLowerCase();
      if (normalizedStatus !== 'aprovado') continue;
      if (!name || !comment) continue;

      reviews.push({
        date: dateVal instanceof Date ? Utilities.formatDate(dateVal, 'America/Sao_Paulo', 'dd/MM/yyyy') : String(dateVal || ''),
        name: String(name).trim(),
        service: String(service || 'Terapia Corporal').trim(),
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        comment: String(comment).trim(),
      });
    }

    // Mais recentes primeiro
    reviews.reverse();

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, count: reviews.length, reviews }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const name = String(data.name || '').trim().slice(0, 80);
    const service = String(data.service || 'Terapia Corporal').trim().slice(0, 100);
    const rating = Math.min(5, Math.max(1, Number(data.rating) || 5));
    const comment = String(data.comment || '').trim().slice(0, 600);

    if (!name || !comment) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: 'Nome e comentário são obrigatórios.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = getOrCreateSheet();
    const nowStr = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm');
    sheet.appendRow([nowStr, name, service, rating, comment, 'Aprovado']);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
