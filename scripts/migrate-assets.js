const fs = require('fs');
const path = require('path');

// Target Directories
const DATA_DIR = path.join(__dirname, '..', 'src', 'data');
const DATA_FILE = path.join(DATA_DIR, 'businesses.json');
const PUBLIC_UPLOADS_DIR = path.join(__dirname, '..', 'public', 'uploads');
const BUSINESSES_UPLOAD_DIR = path.join(PUBLIC_UPLOADS_DIR, 'businesses');
const MENUS_UPLOAD_DIR = path.join(PUBLIC_UPLOADS_DIR, 'menus');

// Source Materials Directories
const SOURCE_PHOTOS_DIR = path.join(__dirname, '..', 'public', 'materiales', 'Fotos app-20260619T230543Z-3-001', 'Fotos app');
const SOURCE_MENUS_DIR = path.join(__dirname, '..', 'public', 'materiales', 'menus-20260619T232128Z-3-001', 'menus');
const OFFLINE_JSON_FILE = path.join(__dirname, '..', 'public', 'businesses-offline.json');

// Ensure Target Directories Exist
[DATA_DIR, PUBLIC_UPLOADS_DIR, BUSINESSES_UPLOAD_DIR, MENUS_UPLOAD_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Helper: Normalize String for Matching
function cleanString(str) {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

// Helper: Get Clean Tokens
function getTokens(str) {
  const clean = cleanString(str);
  const stopWords = new Set(['fotos', 'foto', 'menus', 'menu', 'de', 'la', 'el', 'los', 'las', 'y', 'en', 'del', 'restaurante', 'hotel', 'bar', 'cafe', 'a.c', 'ac']);
  return clean.split(' ').filter(token => token && !stopWords.has(token));
}

// Helper: Match Business Name with Folder Name
function findBestFolderMatch(businessName, folderNames) {
  const bTokens = getTokens(businessName);
  if (bTokens.length === 0) return null;

  let bestMatch = null;
  let maxScore = 0;

  for (const folder of folderNames) {
    const fTokens = getTokens(folder);
    // Count common tokens
    let score = 0;
    bTokens.forEach(t => {
      if (fTokens.includes(t)) score += 2; // Exact token match
      else if (fTokens.some(ft => ft.includes(t) || t.includes(ft))) score += 1; // Partial token match
    });

    if (score > maxScore) {
      maxScore = score;
      bestMatch = folder;
    }
  }

  // Minimum matching threshold
  return maxScore >= 2 ? bestMatch : null;
}

// Helper: Copy Directory Files Recursively
function copyFiles(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return [];
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const copiedPaths = [];
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      const nestedCopied = copyFiles(srcPath, destPath);
      copiedPaths.push(...nestedCopied);
    } else if (entry.isFile()) {
      // Ignore system files
      if (entry.name === '.DS_Store' || entry.name.startsWith('desktop.ini')) continue;
      fs.copyFileSync(srcPath, destPath);
      copiedPaths.push(entry.name);
    }
  }
  return copiedPaths;
}

// ------------------------- Main Migration -------------------------
async function run() {
  console.log('Starting local data and assets migration...');

  // 1. Read Raw Offline Data
  if (!fs.existsSync(OFFLINE_JSON_FILE)) {
    console.error('CRITICAL: businesses-offline.json not found in public/');
    process.exit(1);
  }
  const offlineRaw = JSON.parse(fs.readFileSync(OFFLINE_JSON_FILE, 'utf8'));

  // 2. Read Source Directories
  const sourcePhotoFolders = fs.existsSync(SOURCE_PHOTOS_DIR) ? fs.readdirSync(SOURCE_PHOTOS_DIR) : [];
  const sourceMenuFolders = fs.existsSync(SOURCE_MENUS_DIR) ? fs.readdirSync(SOURCE_MENUS_DIR) : [];

  console.log(`Found ${sourcePhotoFolders.length} photo folders and ${sourceMenuFolders.length} menu folders.`);

  // 3. Process each business row
  const businesses = [];

  for (let idx = 0; idx < offlineRaw.length; idx++) {
    const row = offlineRaw[idx];
    const nrow = {};
    Object.entries(row).forEach(([k, v]) => {
      // Normalize keys just like in fetchBusinesses
      const normKey = k
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
      nrow[normKey] = (v ?? '').toString().trim();
    });

    const nombre = nrow['nombre comercial del negocio'] || '';
    if (!nombre) continue;

    const id = idx + 1;
    const cleanBusinessName = cleanString(nombre);

    console.log(`Processing ID ${id}: ${nombre}`);

    // Map Giros
    const giroRaw = nrow['giro del negocio'] || '';
    const giros = giroRaw.split(/[,;•]| y /i).map(g => g.trim().toLowerCase()).filter(Boolean);

    // Map Payments
    const pagosRaw = nrow['formas de pago aceptadas'] || '';
    const pagos = pagosRaw.split(/[,;•]| y /i).map(g => g.trim()).filter(Boolean);

    // Map Extras
    const extrasRaw = nrow['servicios adicionales disponibles'] || '';
    const extras = extrasRaw.split(/[,;•]| y /i).map(g => g.trim()).filter(Boolean);

    // Basic Business fields
    const businessObj = {
      id,
      nombre,
      giros,
      descripcion: nrow['breve descripcion del negocio'] || '',
      descripcionLarga: nrow['descripcion larga'] || nrow['descripcion larga del negocio'] || nrow['descripcion extendida'] || '',
      direccion: nrow['direccion completa'] || '',
      referencia: nrow['punto de referencia cercano'] || '',
      telefono: nrow['telefono celular de empresa whatsapp'] || nrow['telefono fijo de empresa opcional'] || '',
      phoneDigits: (nrow['telefono celular de empresa whatsapp'] || nrow['telefono fijo de empresa opcional'] || '').replace(/[^\d]/g, ''),
      email: nrow['correo electronico de contacto'] || '',
      redes: nrow['sitio web o redes sociales facebook instagram etc colocar link'] || '',
      horario: nrow['horario de atencion especifique por dia si varia'] || '',
      precios: nrow['rango de precios aproximado'] || '',
      pagos,
      servicios: nrow['servicios o productos que ofrece'] || '',
      especial: nrow['que lo hace unico o especial frente a otros negocios similares'] || '',
      idiomas: nrow['ofrece atencion en algun idioma adicional al espanol'] || '',
      dias: nrow['dias de operacion'] || '',
      googleMaps: nrow['si respondio si por favor copie el enlace'] || '',
      accesible: /si/i.test(nrow['cuenta con instalaciones accesibles para personas con discapacidad'] || ''),
      extras,
      certificaciones: nrow['cuenta con algun tipo de certificacion turistica sanitaria o ambiental'] || '',
      photo: '',
      photos: [],
      menuPhotos: [],
      menuPdfUrl: null,
      menuDigital: []
    };

    // Parse Digital Menu JSON if exists
    const menuDigitalRaw = nrow['menu digital json'] || '';
    if (menuDigitalRaw) {
      try {
        businessObj.menuDigital = JSON.parse(menuDigitalRaw);
      } catch (err) {
        console.error(`Error parsing digital menu JSON for ${nombre}:`, err.message);
      }
    }

    // --- PHOTO / ASSETS MIGRATION ---
    const matchedPhotoFolder = findBestFolderMatch(nombre, sourcePhotoFolders);
    if (matchedPhotoFolder) {
      const srcPath = path.join(SOURCE_PHOTOS_DIR, matchedPhotoFolder);
      const destSubDir = path.join(BUSINESSES_UPLOAD_DIR, String(id));
      
      console.log(`  -> Found photo folder match: "${matchedPhotoFolder}". Copying...`);
      const copiedPhotos = copyFiles(srcPath, destSubDir);

      if (copiedPhotos.length > 0) {
        // Map cover photo (first image) and gallery photos
        // Let's filter image file types only
        const imageExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
        const imagesOnly = copiedPhotos.filter(f => imageExtensions.has(path.extname(f).toLowerCase()));

        if (imagesOnly.length > 0) {
          // Sort to keep Cover/Portada first if named so
          imagesOnly.sort((a, b) => {
            const pa = a.toLowerCase().includes('portada') ? -1 : 0;
            const pb = b.toLowerCase().includes('portada') ? -1 : 0;
            return pa - pb;
          });

          businessObj.photo = `/uploads/businesses/${id}/${imagesOnly[0]}`;
          businessObj.photos = imagesOnly.map(f => `/uploads/businesses/${id}/${f}`);
        }
      }
    }

    // --- MENU / ASSETS MIGRATION ---
    const matchedMenuFolder = findBestFolderMatch(nombre, sourceMenuFolders);
    if (matchedMenuFolder) {
      const srcPath = path.join(SOURCE_MENUS_DIR, matchedMenuFolder);
      const destSubDir = path.join(MENUS_UPLOAD_DIR, String(id));

      console.log(`  -> Found menu folder match: "${matchedMenuFolder}". Copying...`);
      const copiedMenus = copyFiles(srcPath, destSubDir);

      if (copiedMenus.length > 0) {
        // Find PDFs
        const pdfFile = copiedMenus.find(f => path.extname(f).toLowerCase() === '.pdf');
        if (pdfFile) {
          businessObj.menuPdfUrl = `/uploads/menus/${id}/${pdfFile}`;
        } else {
          // It's image files
          const imageExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
          const menuImages = copiedMenus.filter(f => imageExtensions.has(path.extname(f).toLowerCase()));
          businessObj.menuPhotos = menuImages.map(f => `/uploads/menus/${id}/${f}`);
        }
      }
    }

    // Apply defaults or fallback URLs if no local images found
    if (!businessObj.photo) {
      businessObj.photo = '';
    }

    businesses.push(businessObj);
  }

  // 4. Save structured JSON Database
  fs.writeFileSync(DATA_FILE, JSON.stringify(businesses, null, 2), 'utf8');
  console.log(`\nSUCCESS: Migration complete. Generated local database with ${businesses.length} businesses at:`);
  console.log(DATA_FILE);
}

run().catch(console.error);
