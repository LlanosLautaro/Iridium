# La trampa del mouse: anota qué programa lo encierra en una parte de la pantalla.
# Windows guarda un solo encierro para toda la PC (ClipCursor) y no dice quién lo puso: se deduce por la ventana,
# visible u oculta, que mide lo mismo que el encierro, y por la que está adelante.
#   sin nada   se queda esperando, sin ventana
#   -Marcar    anota cómo está todo ahora, suelta el mouse y termina (lo mismo que Ctrl+Alt+M con la trampa puesta)
#   -Segundos  se va sola después de ese tiempo (para probarla)
param([switch]$Marcar, [int]$Segundos = 0, [string]$Registro = "$PSScriptRoot\salida\trampa-mouse.log")
$ErrorActionPreference = 'Continue'
Add-Type @'
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class Trampa {
  [StructLayout(LayoutKind.Sequential)] public struct R { public int l, t, r, b; }
  [StructLayout(LayoutKind.Sequential)] public struct P { public int x, y; }
  delegate bool Cada(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] static extern bool GetClipCursor(out R r);
  [DllImport("user32.dll")] static extern bool ClipCursor(IntPtr r);
  [DllImport("user32.dll")] static extern bool GetCursorPos(out P p);
  [DllImport("user32.dll")] static extern int GetSystemMetrics(int i);
  [DllImport("user32.dll")] static extern short GetAsyncKeyState(int k);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern IntPtr WindowFromPoint(P p);
  [DllImport("user32.dll")] static extern IntPtr GetAncestor(IntPtr h, uint f);
  [DllImport("user32.dll")] static extern bool EnumWindows(Cada c, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr h, out R r);
  [DllImport("user32.dll")] static extern bool ClientToScreen(IntPtr h, ref P p);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  public static uint Pid(IntPtr h) { uint p; GetWindowThreadProcessId(h, out p); return p; }
  public static string Texto(R r) { return r.l + "," + r.t + " a " + r.r + "," + r.b + " (" + (r.r - r.l) + "x" + (r.b - r.t) + ")"; }
  // null si el mouse puede ir por toda la pantalla.
  public static string Encierro() {
    R r; if (!GetClipCursor(out r)) return null;
    int x = GetSystemMetrics(76), y = GetSystemMetrics(77);
    bool libre = r.l <= x && r.t <= y && r.r >= x + GetSystemMetrics(78) && r.b >= y + GetSystemMetrics(79);
    return libre ? null : Texto(r);
  }
  public static bool Atajo() { return GetAsyncKeyState(0x11) < 0 && GetAsyncKeyState(0x12) < 0 && GetAsyncKeyState(0x4D) < 0; }
  public static void Soltar() { ClipCursor(IntPtr.Zero); }
  public static string Ventana(IntPtr h) {
    if (h == IntPtr.Zero) return "ninguna";
    var t = new StringBuilder(200); GetWindowText(h, t, 200); var c = new StringBuilder(200); GetClassName(h, c, 200);
    R r; GetWindowRect(h, out r); uint p = Pid(h); string n = "?";
    try { n = System.Diagnostics.Process.GetProcessById((int)p).ProcessName; } catch { }
    return n + " [" + p + "] " + c + " | " + t + " | " + Texto(r) + (IsWindowVisible(h) ? "" : " | OCULTA");
  }
  public static IntPtr Adelante() { return GetForegroundWindow(); }
  public static IntPtr Debajo() { P p; GetCursorPos(out p); return GetAncestor(WindowFromPoint(p), 2); }
  public static string Cursor() { P p; GetCursorPos(out p); return p.x + "," + p.y; }
  static bool Cerca(R a, R b) { return Math.Abs(a.l - b.l) < 4 && Math.Abs(a.t - b.t) < 4 && Math.Abs(a.r - b.r) < 4 && Math.Abs(a.b - b.b) < 4; }
  public static List<IntPtr> MidenIgual() {
    R e; GetClipCursor(out e); var s = new List<IntPtr>();
    EnumWindows((h, l) => {
      R v, c; GetWindowRect(h, out v); GetClientRect(h, out c); P p = new P(); ClientToScreen(h, ref p);
      c.l += p.x; c.r += p.x; c.t += p.y; c.b += p.y;
      if (Cerca(v, e) || Cerca(c, e)) s.Add(h); return true;
    }, IntPtr.Zero);
    return s;
  }
}
'@
[void][Trampa]::SetProcessDPIAware()
New-Item -ItemType Directory -Force (Split-Path $Registro) | Out-Null
function Write-Linea($t) { "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $t" | Out-File $Registro -Append -Encoding utf8 }

# Quién abrió a quién: si fue Iridium al correr algo, aparece en la cadena.
function Get-Cadena($id, $todos) {
  $s = @()
  for ($i = 0; $i -lt 8 -and $id; $i++) {
    $p = $todos[[int]$id]
    if (-not $p) { break }
    $s += "$($p.Name) [$id]"; $id = $p.ParentProcessId
  }
  $s -join ' < '
}

function Write-Momento($motivo, [switch]$Soltar) {
  # Primero lo que puede cambiar enseguida; la cadena, que tarda, al final.
  $e = [Trampa]::Encierro(); $a = [Trampa]::Adelante(); $d = [Trampa]::Debajo(); $c = [Trampa]::Cursor()
  $iguales = @(); if ($e) { $iguales = @([Trampa]::MidenIgual()) }
  if ($Soltar) { [Trampa]::Soltar() }
  Write-Linea "== $motivo$(if ($Soltar) { ' (mouse soltado)' })"
  Write-Linea "   encierro: $(if ($e) { $e } else { 'ninguno' }) · mouse en $c"
  Write-Linea "   adelante: $([Trampa]::Ventana($a))"
  Write-Linea "   debajo del mouse: $([Trampa]::Ventana($d))"
  foreach ($h in $iguales) { Write-Linea "   mide lo mismo: $([Trampa]::Ventana($h))" }
  $ids = @($iguales + $a + $d | Where-Object { $_ -ne [IntPtr]::Zero } | ForEach-Object { [Trampa]::Pid($_) } | Select-Object -Unique -First 6)
  # Una sola consulta: de a un proceso tarda unos 2 s cada uno.
  $todos = @{}; Get-CimInstance Win32_Process -Property Name, ProcessId, ParentProcessId | ForEach-Object { $todos[[int]$_.ProcessId] = $_ }
  foreach ($id in $ids) { Write-Linea "   lo abrió: $(Get-Cadena $id $todos)" }
}

if ($Marcar) { Write-Momento 'marcado a mano' -Soltar; exit 0 }

$unico = New-Object Threading.Mutex($false, 'Local\IridiumTrampaMouse')
$mia = $false; try { $mia = $unico.WaitOne(0) } catch [Threading.AbandonedMutexException] { $mia = $true }
if (-not $mia) { Write-Host 'La trampa ya estaba puesta.'; exit 0 }
Write-Linea 'trampa puesta'
$inicio = Get-Date; $visto = $null; $desde = $null; $anotado = $false; $apretado = $false
while (-not $Segundos -or ((Get-Date) - $inicio).TotalSeconds -lt $Segundos) {
  $ahora = [Trampa]::Encierro()
  if ($ahora -ne $visto) {
    if ($anotado) { Write-Linea "   terminó a los $([int]((Get-Date) - $desde).TotalSeconds) s" }
    $visto = $ahora; $desde = Get-Date; $anotado = $false
  }
  # Menos de un segundo es lo normal al mover una ventana.
  if ($visto -and -not $anotado -and ((Get-Date) - $desde).TotalSeconds -ge 1) { $anotado = $true; Write-Momento 'mouse encerrado' }
  $tecla = [Trampa]::Atajo()
  if ($tecla -and -not $apretado) { Write-Momento 'Ctrl+Alt+M' -Soltar }
  $apretado = $tecla
  Start-Sleep -Milliseconds 100
}
Write-Linea 'trampa sacada'
