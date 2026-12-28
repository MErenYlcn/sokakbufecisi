/* Sokak Büfecisi: bilgisayar penceresi. Oyun dosyaları pakettedir, internet gerekmez.
   İnternet varsa açılışta yeni sürüme bakılır; Windows ve Linux kendini yeniler, eskisini silmek gerekmez. */
const { app, BrowserWindow, Menu, protocol, net, session, shell } = require('electron');
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');

const KOK = app.isPackaged ? path.join(process.resourcesPath, 'oyun') : path.join(__dirname, '..', 'sokak-bufecisi');
protocol.registerSchemesAsPrivileged([{ scheme: 'oyun', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.commandLine.appendSwitch('force_high_performance_gpu'); // iki ekran kartı varsa güçlüsü

let pencere = null;
function ac() {
  pencere = new BrowserWindow({
    width: 1280, height: 720, minWidth: 800, minHeight: 450, show: false, title: 'Sokak Büfecisi', backgroundColor: '#2b0f0c',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: true },
  });
  const sinama = process.argv.find((a) => a.startsWith('--sinama='));
  if (sinama) pencere.setContentSize(800, 450); else pencere.maximize();
  pencere.show();
  pencere.webContents.on('before-input-event', (e, t) => { if (t.type === 'keyDown' && t.key === 'F11') { pencere.setFullScreen(!pencere.isFullScreen()); e.preventDefault(); } });
  pencere.webContents.on('will-navigate', (e, u) => { if (u === 'oyun://bufe/guncelle') { e.preventDefault(); if (yeni) yeni(); } else if (!u.startsWith('oyun://')) e.preventDefault(); });
  pencere.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  pencere.on('closed', () => { pencere = null; });
  pencere.loadURL('oyun://bufe/index.html');
  if (sinama) sina(sinama.slice(9)); else if (app.isPackaged) pencere.webContents.once('did-finish-load', () => setTimeout(guncelle, 4000));
}

/* güncelleme: arka planda iner, menüde düğmesi çıkar; basılmazsa oyundan çıkınca kurulur. İnternet yoksa sessizce geçilir */
let yeni = null; const DEPO = 'MErenYlcn/sokakbufecisi';
function duyur(surum, f) { yeni = f; if (pencere) pencere.webContents.executeJavaScript(`window.yeniSurum = ${JSON.stringify(String(surum))}; window.surumGoster && window.surumGoster()`).catch(() => {}); }
async function guncelle() {
  try {
    if (process.platform === 'darwin') { // imzasız Mac uygulaması kendini değiştiremez: indirme sayfası açılır
      const y = await (await net.fetch(`https://api.github.com/repos/${DEPO}/releases/latest`)).json(), s = String(y.tag_name || '').replace(/^v/, ''), sayi = (v) => v.split('.').map(Number), a = sayi(s), b = sayi(app.getVersion());
      if (/^\d+(\.\d+)+$/.test(s) && [0, 1, 2].reduce((k, i) => k || (a[i] || 0) - (b[i] || 0), 0) > 0) duyur(s, () => shell.openExternal('https://merenylcn.github.io/sokakbufecisi/#indir'));
      return;
    }
    const { autoUpdater: g } = require('electron-updater'); g.on('error', () => {}); g.on('update-downloaded', (q) => duyur(q.version, () => g.quitAndInstall(true, true))); await g.checkForUpdates();
  } catch { /* internet yok ya da site yanıt vermedi */ }
}

/* --sinama=resim.png: derleme sonrası denetim. Menü gelince oyunu başlatır, görüntü alır ve kapanır */
async function sina(resim) {
  const w = pencere.webContents, hata = [], bekle = (ms) => new Promise((r) => setTimeout(r, ms)), js = (k) => w.executeJavaScript(k), son = (k, m) => { fs.writeFileSync(resim + '.txt', m); app.exit(k); };
  w.on('console-message', (e) => { if (e.level === 'error') hata.push(e.message); });
  try {
    const hazir = 'window.READY === 1 || window.READY === true';
    for (let i = 0; !(await js(hazir)); i++) { if (i > 120) return son(1, 'menü gelmedi ' + hata.join('\n')); await bekle(1000); }
    await bekle(3000); await w.executeJavaScript("document.querySelector('#m-start').click()", true);
    const durum = () => js("document.querySelector('#obj').textContent + ' | fare kilidi: ' + !!document.pointerLockElement"), bek = async (k) => { for (let i = 0; i < 120; i++) { if (await js(k)) return true; await bekle(1000); } return false; };
    if (!(await bek("document.body.classList.contains('film')"))) return son(6, 'açılış filmi başlamadı ' + await durum()); // yeni oyun filmle açılır
    await bekle(2000); await w.executeJavaScript("document.querySelector('#film button').click()", true);
    if (!(await bek("!!document.querySelector('#acts button')"))) return son(4, 'işlem düğmesi gelmedi ' + await durum());
    const once = await durum(), [en, boy] = pencere.getContentSize();
    let kalkti = false; // fare kilidi yeni oturuyorsa ilk tık boşa gidebilir, oyuncu gibi yeniden tıklanır
    for (let n = 0; n < 6 && !kalkti; n++) {
      await bekle(2000); for (const type of ['mouseDown', 'mouseUp']) w.sendInputEvent({ type, x: en >> 1, y: boy >> 1, button: 'left', clickCount: 1 }); // yataktan sol tıkla kalkar
      for (let i = 0; i < 20 && !kalkti; i++) { await bekle(1000); kalkti = await js("!/Yataktan/.test(document.querySelector('#obj').textContent)"); }
    }
    if (!kalkti) return son(5, 'sol tık işlemedi ' + await durum());
    const sonra = await durum();
    const g = await w.capturePage(); fs.writeFileSync(resim, g.toPNG()); son(hata.length || g.isEmpty() ? 2 : 0, (hata.join('\n') || 'tamam') + `\nönce: ${once}\nsonra: ${sonra}`);
  } catch (e) { son(3, String(e)); }
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (pencere) { if (pencere.isMinimized()) pencere.restore(); pencere.focus(); } });
  app.whenReady().then(() => {
    if (process.platform !== 'darwin') Menu.setApplicationMenu(null); // Mac'te Cmd+Q menüden gelir
    session.defaultSession.setPermissionRequestHandler((w, izin, tamam) => tamam(['fullscreen', 'pointerLock'].includes(izin)));
    protocol.handle('oyun', (istek) => {
      const f = path.normalize(path.join(KOK, decodeURIComponent(new URL(istek.url).pathname)));
      if (f !== KOK && !f.startsWith(KOK + path.sep)) return new Response('', { status: 403 });
      return fs.existsSync(f) ? net.fetch(pathToFileURL(f).toString()) : new Response('', { status: 404 });
    });
    ac();
  });
  app.on('window-all-closed', () => app.quit());
}
