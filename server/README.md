# Tuning Show - Upload Server

Jednostavan Node.js/Express server za čuvanje slika na VPS-u umesto Supabase Storage.

## Setup

1. **Instaliraj zavisnosti:**
```bash
npm install
```

2. **Kreiraj `.env` fajl** (kopija od `.env.example`):
```bash
cp .env.example .env
```

3. **Konfiguruj `.env`:**
```env
PORT=3001
BASE_URL=http://tvoj-vps.com:3001
```

4. **Pokreni server:**
```bash
npm start
```

Za razvoj sa auto-reload-om:
```bash
npm run dev
```

## API

### Upload slike
**POST** `/api/upload`

Očekuje `multipart/form-data` sa do 4 slike:
```javascript
const formData = new FormData();
formData.append("files", file1);
formData.append("files", file2);

const response = await fetch("http://localhost:3001/api/upload", {
  method: "POST",
  body: formData,
});

const data = await response.json();
// data.urls → niz URL-ova slika
```

### Health check
**GET** `/api/health`

Vraća: `{ status: "OK", timestamp: "..." }`

## Production Deployment

Kada deployuješ na VPS:

1. Instaliraj Node.js na VPS-u
2. Kloniraj ili copy-uj `server` folder
3. `npm install`
4. Postavi `.env` sa pravim `BASE_URL`:
   ```env
   PORT=3001
   BASE_URL=https://tvoj-domen.com:3001
   ```
5. Pokreni sa `npm start` ili koristi PM2/systemd za auto-restart

## Struktura

```
server/
├── server.js          # Express server
├── package.json       # Zavisnosti
├── .env.example      # Primer config-a
├── .env              # Tvoj config (GITIGNORE)
└── uploads/          # Slike se čuvaju ovde (GITIGNORE)
```

## Bezbednost

- ✅ Samo JPG i PNG su dozvoljeni
- ✅ Max 10MB po slici
- ✅ CORS enabled
- ❌ Za production: dodaj autentifikaciju i rate limiting

## Troubleshooting

**"Cannot find module 'multer'"**
```bash
npm install
```

**Port 3001 je već zauzet:**
```bash
PORT=3002 npm start
```

**CORS greške:**
- Proverti da `BASE_URL` odgovara stvarnom domenu
- Proveri firewall pravila na VPS-u
