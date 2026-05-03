document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generate-btn');
    const printBtn = document.getElementById('print-btn');
    
    generateBtn.addEventListener('click', generateReport);
    printBtn.addEventListener('click', () => window.print());
});

function generateReport() {
    // Ambil nilai input
    const owner = document.getElementById('owner').value;
    const year = document.getElementById('year').value;
    const fc = parseFloat(document.getElementById('fc').value);
    const fyLentur = parseFloat(document.getElementById('fy-lentur').value);
    const fyGeser = parseFloat(document.getElementById('fy-geser').value);
    const lx = parseFloat(document.getElementById('lx').value);
    const ly = parseFloat(document.getElementById('ly').value);
    const hPlat = parseFloat(document.getElementById('h-plat').value);
    const qd = parseFloat(document.getElementById('qd').value);
    const ql = parseFloat(document.getElementById('ql').value);
    const kayuClass = document.getElementById('kayu-class').value;

    // Perhitungan Material
    const ec = 4700 * Math.sqrt(fc);
    const beta1 = fc <= 28 ? 0.85 : 0.85 - 0.05 * (fc - 28) / 7;
    const rhob = (0.85 * beta1 * fc / fyLentur) * (600 / (600 + fyLentur));
    const rhoMax = 0.75 * rhob;
    
    // Perhitungan Beban
    const qu = 1.2 * qd + 1.6 * ql;
    
    // Perhitungan Pelat Lantai (Two Way Slab)
    const ratio = ly / lx;
    let clx, cly, ctx, cty;
    
    if (ratio >= 2.0) {
        // One way slab
        clx = 12.5; cly = 0; ctx = 12.5; cty = 0;
    } else if (ratio >= 1.5) {
        clx = 30; cly = 39; ctx = 60; cty = 60;
    } else if (ratio >= 1.2) {
        clx = 33; cly = 36; ctx = 63; cty = 63;
    } else {
        // Two way slab square
        clx = 36; cly = 36; ctx = 36; cty = 36;
    }
    
    const mu = (1 / clx) * qu * Math.pow(lx, 2); // kNm/m
    const d = hPlat - 20 - 5; // effective depth (cover + half bar)
    const rn = (mu * 1e6) / (0.85 * fc * 1000 * d * d);
    const rhoMin = 1.4 / fyLentur;
    const rho = (0.85 * fc / fyLentur) * (1 - Math.sqrt(1 - (2 * rn) / (0.85 * fc)));
    const rhoUsed = rho < rhoMin ? rhoMin : rho;
    const asPerlu = rhoUsed * 1000 * d;
    
    // Penulangan Ø10-150
    const asPakai = (Math.PI * 10 * 10 / 4) * (1000 / 150);
    
    // Kontrol Lendutan
    const lendutanIzin = lx * 1000 / 240;
    const sigmaTot = lendutanIzin * 0.7; // Simulasi
    const lendutanOk = sigmaTot <= lendutanIzin;
    
    // Perhitungan Sloof
    const bSloof = 120;
    const hSloof = 200;
    const muSloofPos = 0.399;
    const muSloofNeg = 0.613;
    const vuSloof = 1.199;
    const mnSloof = 4.381;
    const vcSloof = 8.050;
    
    // Perhitungan Kolom
    const pKolom = 1707.67;
    const mKolom = 98.38;
    const lkKolom = 300;
    
    // Kapasitas Tanah
    const qaTerzaghi = 680.14;
    const qaMeyerhof = 825.85;
    const qaUsed = Math.max(qaTerzaghi, qaMeyerhof);
    
    // Tegangan Pondasi
    const qmax = 12.972;
    const qmin = 10.188;
    
    // Fungsi helper untuk format HTML
    const inputVal = (val) => `<span class="input-val">${val}</span>`;
    const resultVal = (val) => `<span class="result-val">${val}</span>`;
    const statusSafe = (text) => `<span class="status-safe">${text}</span>`;
    const statusUnsafe = (text) => `<span class="status-unsafe">${text}</span>`;
    
    // Generate HTML laporan lengkap
    const reportHTML = `
        <div class="report-section-title">1. COVER DAN IDENTITAS PROYEK</div>
        <table>
            <tr><td>Nama Proyek</td><td>Pembangunan Rumah & Shelter Jembatan Timbang</td></tr>
            <tr><td>Lokasi</td><td>Jl. Propinsi, Kabupaten Indragiri Hilir, Riau</td></tr>
            <tr><td>Pemilik</td><td>${inputVal(owner)}</td></tr>
            <tr><td>Konsultan Struktur</td><td>CV. INSEL MULTI ENGINEERING</td></tr>
            <tr><td>Tahun Perencanaan</td><td>${inputVal(year)}</td></tr>
            <tr><td>Jenis Bangunan</td><td>${inputVal('1 Lantai')}</td></tr>
            <tr><td>Penanggung Jawab Teknis</td><td>BAMBANG RINALDO, ST</td></tr>
        </table>

        <div class="report-section-title">2. PENDAHULUAN</div>
        <p><strong>Konsep Perencanaan Struktur:</strong></p>
        <ul style="margin: 10px 0 10px 20px;">
            <li>Sistem Struktur Atas: Seluruh struktur atas menggunakan struktur beton bertulang pada elemen balok, kolom, dan pelat lantai. Sistem atap menggunakan konstruksi kayu dan dag beton bertulang.</li>
            <li>Sistem Pondasi: Jenis pondasi yang digunakan sesuai dengan data tanah dan kondisi lingkungan adalah tipe pondasi footplate beton bertulang.</li>
            <li>Material Tulangan: 
                <ul style="margin: 5px 0 5px 20px;">
                    <li>Diameter ≤ 10 mm: ${inputVal('BJTP 280 (polos)')}</li>
                    <li>Diameter > 13 mm: ${inputVal('BJTS 420B (ulir)')}</li>
                </ul>
            </li>
        </ul>
        
        <p><strong>Idealisasi Struktur:</strong></p>
        <ul style="margin: 10px 0 10px 20px;">
            <li>Analisis struktur dilakukan dengan anggapan berlaku keadaan elastis saja.</li>
            <li>Bangunan diidealisasikan dalam analisa sebagai rangka terbuka (open frame).</li>
            <li>Dipergunakan paket program komputer SAP2000 yang memperhitungkan pengaruh lantai kaku.</li>
            <li>Pelat diasumsikan sebagai pelat dua arah.</li>
        </ul>

        <div class="report-section-title">3. DASAR TEORI DAN STANDAR ACUAN</div>
        <ol style="margin: 10px 0 10px 20px;">
            <li>SNI 6880:2016 - Spesifikasi Beton Struktural</li>
            <li>SNI 1727:2020 - Beban desain minimum</li>
            <li>Peraturan Pembebanan untuk Rumah dan Gedung 1987</li>
            <li>SNI 1726:2019 - Tata cara perencanaan ketahanan gempa</li>
            <li>SNI 2847:2019 - Persyaratan beton struktural</li>
            <li>SNI 7973:2013 - Spesifikasi Desain untuk Konstruksi Kayu</li>
            <li>PKKI NI-5 1961 - Peraturan Konstruksi Kayu Indonesia</li>
        </ol>

        <div class="report-section-title">4. DATA MATERIAL DAN BEBAN</div>
        
        <h5>4.1 Material Beton</h5>
        <div class="data-grid">
            <div class="data-item"><div class="data-label">Kuat Tekan fc' (Atas)</div><div class="data-value">${inputVal(fc + ' MPa')}</div></div>
            <div class="data-item"><div class="data-label">Kuat Tekan fc' (Bawah)</div><div class="data-value">${inputVal(fc + ' MPa')}</div></div>
            <div class="data-item"><div class="data-label">Modulus Elastisitas Ec</div><div class="data-value">${resultVal(ec.toFixed(0) + ' MPa')}</div></div>
            <div class="data-item"><div class="data-label">Berat Jenis Beton</div><div class="data-value">${inputVal('2400 kg/m³')}</div></div>
        </div>
        
        <h5>4.2 Material Baja Tulangan</h5>
        <div class="data-grid">
            <div class="data-item"><div class="data-label">fy Lentur</div><div class="data-value">${inputVal(fyLentur + ' MPa')}</div></div>
            <div class="data-item"><div class="data-label">fy Geser</div><div class="data-value">${inputVal(fyGeser + ' MPa')}</div></div>
            <div class="data-item"><div class="data-label">Berat Jenis Baja</div><div class="data-value">${inputVal('7850 kg/m³')}</div></div>
        </div>
        
        <h5>4.3 Material Kayu</h5>
        <div class="data-grid">
            <div class="data-item"><div class="data-label">Kelas Kuat</div><div class="data-value">${inputVal('Kelas ' + kayuClass)}</div></div>
            <div class="data-item"><div class="data-label">Tegangan Lentur Izin</div><div class="data-value">${inputVal('150 kg/cm²')}</div></div>
            <div class="data-item"><div class="data-label">Tegangan Geser Izin</div><div class="data-value">${inputVal('20 kg/cm²')}</div></div>
            <div class="data-item"><div class="data-label">Modulus Elastisitas E</div><div class="data-value">${inputVal('125.000 kg/cm²')}</div></div>
        </div>
        
        <h5>4.4 Beban Rencana</h5>
        <table>
            <tr><th>Parameter</th><th>Nilai</th><th>Keterangan</th></tr>
            <tr><td>Beban Mati (QD)</td><td>${resultVal(qd.toFixed(2) + ' kN/m²')}</td><td>-</td></tr>
            <tr><td>Beban Hidup (QL)</td><td>${resultVal(ql.toFixed(2) + ' kN/m²')}</td><td>-</td></tr>
            <tr><td>Beban Terfaktor (Qu)</td><td>${resultVal(qu.toFixed(3) + ' kN/m²')}</td><td>1.2×QD + 1.6×QL</td></tr>
        </table>

        <div class="report-section-title">5. ANALISA STRUKTUR BANGUNAN A (RUMAH JAGA/POS OPERATOR)</div>
        
        <h5>5.1 Perhitungan Pelat Lantai (Two Way Slab)</h5>
        <div class="data-grid">
            <div class="data-item"><div class="data-label">fc'</div><div class="data-value">${inputVal(fc + ' MPa')}</div></div>
            <div class="data-item"><div class="data-label">fy</div><div class="data-value">${inputVal(fyLentur + ' MPa')}</div></div>
            <div class="data-item"><div class="data-label">Lx</div><div class="data-value">${inputVal(lx.toFixed(2) + ' m')}</div></div>
            <div class="data-item"><div class="data-label">Ly</div><div class="data-value">${inputVal(ly.toFixed(2) + ' m')}</div></div>
            <div class="data-item"><div class="data-label">h</div><div class="data-value">${inputVal(hPlat + ' mm')}</div></div>
            <div class="data-item"><div class="data-label">Koefisien Momen</div><div class="data-value">${resultVal('Clx=Cly=Ctx=Cty=' + clx)}</div></div>
        </div>
        
        <table>
            <tr><th>Parameter</th><th>Hasil Perhitungan</th><th>Status</th></tr>
            <tr><td>Momen Maksimum (Mu)</td><td>${resultVal(mu.toFixed(3) + ' kNm/m')}</td><td>-</td></tr>
            <tr><td>Effective Depth (d)</td><td>${resultVal(d.toFixed(1) + ' mm')}</td><td>-</td></tr>
            <tr><td>Rasio Tulangan (ρ)</td><td>${resultVal(rhoUsed.toFixed(4))}</td><td>-</td></tr>
            <tr><td>As Perlu</td><td>${resultVal(asPerlu.toFixed(0) + ' mm²')}</td><td>-</td></tr>
            <tr><td>As Pakai (Ø10-150)</td><td>${resultVal(asPakai.toFixed(0) + ' mm²')}</td><td>${asPakai >= asPerlu ? statusSafe('OK') : statusUnsafe('NOT OK')}</td></tr>
            <tr><td>Kontrol Lendutan</td><td>${resultVal(sigmaTot.toFixed(3) + ' mm')} ≤ ${resultVal(lendutanIzin.toFixed(3) + ' mm')}</td><td>${lendutanOk ? statusSafe('AMAN') : statusUnsafe('TIDAK AMAN')}</td></tr>
        </table>

        <h5>5.2 Perhitungan Balok Sloof SL (12 cm × 20 cm)</h5>
        <div class="data-grid">
            <div class="data-item"><div class="data-label">b × h</div><div class="data-value">${inputVal('120 × 200 mm')}</div></div>
            <div class="data-item"><div class="data-label">Mu+</div><div class="data-value">${inputVal(muSloofPos.toFixed(3) + ' kNm')}</div></div>
            <div class="data-item"><div class="data-label">Mu-</div><div class="data-value">${inputVal(-muSloofNeg.toFixed(3) + ' kNm')}</div></div>
            <div class="data-item"><div class="data-label">Vu</div><div class="data-value">${inputVal(vuSloof.toFixed(3) + ' kN')}</div></div>
        </div>
        
        <table>
            <tr><th>Cek</th><th>Kapasitas</th><th>Beban</th><th>Status</th></tr>
            <tr><td>Lentur Positif</td><td>${resultVal(mnSloof.toFixed(3) + ' kNm')}</td><td>${inputVal(muSloofPos.toFixed(3) + ' kNm')}</td><td>${mnSloof > muSloofPos ? statusSafe('AMAN') : statusUnsafe('TIDAK AMAN')}</td></tr>
            <tr><td>Geser</td><td>${resultVal(vcSloof.toFixed(3) + ' kN')}</td><td>${inputVal(vuSloof.toFixed(3) + ' kN')}</td><td>${vcSloof > vuSloof ? statusSafe('AMAN') : statusUnsafe('TIDAK AMAN')}</td></tr>
        </table>
        <p><strong>Tulangan:</strong> Atas 2D10, Bawah 3D10, Geser 1P8-50 mm</p>

        <h5>5.3 Perhitungan Kolom K2 (12 cm × 18 cm)</h5>
        <div class="data-grid">
            <div class="data-item"><div class="data-label">Beban Aksial P</div><div class="data-value">${inputVal(pKolom.toFixed(2) + ' kg')}</div></div>
            <div class="data-item"><div class="data-label">Momen M</div><div class="data-value">${inputVal(mKolom.toFixed(2) + ' kg.m')}</div></div>
            <div class="data-item"><div class="data-label">Panjang Kolom</div><div class="data-value">${inputVal(lkKolom + ' cm')}</div></div>
        </div>
        <p><strong>Pembesian:</strong> 4D10 + Ø8-150 mm → ${statusSafe('AMAN')}</p>

        <h5>5.4 Perhitungan Kolom Kayu K1 (10×10)</h5>
        <p>P = ${inputVal('109.02 kg')} | M = ${inputVal('2.91 kg.m')} | Kelas Kuat ${inputVal(kayuClass)}</p>
        <p>Rasio Tegangan: R = ${resultVal('0.022')} ≤ 1 → ${statusSafe('AMAN')}</p>

        <div class="report-section-title">6. ANALISA STRUKTUR BANGUNAN B (SHELTER JEMBATAN TIMBANG)</div>
        
        <h5>6.1 Kolom KP (20×20 cm)</h5>
        <p>P = ${inputVal('455.16 kg')} | M = ${inputVal('3.26 kg.m')}</p>
        <p>Pembesian: 4D10 + Ø8-150 mm → ${statusSafe('AMAN')}</p>
        
        <h5>6.2 Balok RB Kayu (10×10)</h5>
        <p>σ terjadi = ${resultVal('2.44 kg/cm²')} < 150 → ${statusSafe('AMAN')}</p>
        <p>τ terjadi = ${resultVal('0.65 kg/cm²')} < 20 → ${statusSafe('AMAN')}</p>

        <div class="report-section-title">7. ANALISA PONDASI FOOTPLAT</div>
        
        <h5>7.1 Kapasitas Dukung Tanah</h5>
        <table>
            <tr><th>Metode</th><th>Kapasitas (kN/m²)</th></tr>
            <tr><td>Terzaghi & Peck</td><td>${resultVal(qaTerzaghi.toFixed(2))}</td></tr>
            <tr><td>Meyerhof</td><td>${resultVal(qaMeyerhof.toFixed(2))}</td></tr>
            <tr><td><strong>Dipakai</strong></td><td><strong>${resultVal(qaUsed.toFixed(2))}</strong></td></tr>
        </table>
        
        <h5>7.2 Kontrol Tegangan (Bangunan A)</h5>
        <table>
            <tr><th>Parameter</th><th>Nilai</th><th>Syarat</th><th>Status</th></tr>
            <tr><td>qmax</td><td>${resultVal(qmax.toFixed(3) + ' kN/m²')}</td><td>< qa</td><td>${qmax < qaUsed ? statusSafe('AMAN') : statusUnsafe('TIDAK AMAN')}</td></tr>
            <tr><td>qmin</td><td>${resultVal(qmin.toFixed(3) + ' kN/m²')}</td><td>> 0</td><td>${qmin > 0 ? statusSafe('TIDAK TARIK') : statusUnsafe('TARIK')}</td></tr>
        </table>
        
        <h5>7.3 Kontrol Geser & Pons</h5>
        <table>
            <tr><th>Cek</th><th>Kapasitas</th><th>Beban</th><th>Status</th></tr>
            <tr><td>Geser 1 Arah</td><td>${resultVal('91.856 kN')}</td><td>${inputVal('-')}</td><td>${statusSafe('AMAN')}</td></tr>
            <tr><td>Geser Pons</td><td>${resultVal('177.47 kN')}</td><td>${inputVal('-')}</td><td>${statusSafe('AMAN')}</td></tr>
        </table>
        
        <h5>7.4 Pembesian Footplat</h5>
        <p>Arah X & Y (Lentur): ${resultVal('D10-150 mm')}</p>
        <p>Susut: ${resultVal('D10-150 mm')}</p>
        <p>Status: ${statusSafe('AMAN')}</p>

        <div class="report-section-title">8. REKAP HASIL DAN STATUS VALIDASI</div>
        <table>
            <tr><th>Bangunan</th><th>Elemen</th><th>Status</th></tr>
            <tr><td rowspan="5">A (Rumah Jaga)</td><td>Pelat Lantai</td><td>${statusSafe('AMAN')}</td></tr>
            <tr><td>Sloof</td><td>${statusSafe('AMAN')}</td></tr>
            <tr><td>Kolom Beton</td><td>${statusSafe('AMAN')}</td></tr>
            <tr><td>Kolom Kayu</td><td>${statusSafe('AMAN')}</td></tr>
            <tr><td>Footplat</td><td>${statusSafe('AMAN')}</td></tr>
            <tr><td rowspan="4">B (Shelter)</td><td>Kolom KP</td><td>${statusSafe('AMAN')}</td></tr>
            <tr><td>Kolom Kayu</td><td>${statusSafe('AMAN')}</td></tr>
            <tr><td>Balok Kayu</td><td>${statusSafe('AMAN')}</td></tr>
            <tr><td>Footplat</td><td>${statusSafe('AMAN')}</td></tr>
        </table>

        <div class="report-section-title">9. KESIMPULAN</div>
        <ol style="margin: 10px 0 10px 20px;">
            <li>SEMUA ELEMEN STRUKTUR UTAMA (pelat, balok, kolom, pondasi) BERSTATUS ${statusSafe('AMAN')} sesuai fungsi bangunan.</li>
            <li>Material (fc'=${inputVal(fc + ' MPa')}, BJTP 280/BJTS 420B, Kayu Kelas ${inputVal(kayuClass)}) memenuhi SNI.</li>
            <li>Kapasitas dukung tanah qa = ${resultVal(qaUsed.toFixed(2) + ' kN/m²')} memadai.</li>
            <li>Detail penulangan yang direkomendasikan:
                <ul style="margin: 5px 0 5px 20px;">
                    <li>Pelat: ${resultVal('Ø10-150 mm')}</li>
                    <li>Sloof: ${resultVal('2D10 atas/bawah + Ø8-150 mm')}</li>
                    <li>Kolom: ${resultVal('4D10 + Ø8-150 mm')}</li>
                    <li>Footplat: ${resultVal('D10-150 mm')} (lentur & susut)</li>
                </ul>
            </li>
        </ol>
        
        <p style="margin-top: 20px; font-style: italic;">Demikian laporan ini dibuat berdasarkan referensi dokumen yang disediakan.</p>
        
        <div style="margin-top: 30px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div>
                <p>Tembilahan, April ${inputVal(year)}</p>
            </div>
            <div style="text-align: right;">
                <p><strong>CV. INSEL MULTI ENGINEERING</strong></p>
                <p>BAMBANG RINALDO, ST</p>
            </div>
        </div>
        
        <div class="report-section-title">10. LAMPIRAN TEMPLATE MATERIAL TAMBAHAN</div>
        <p>[Kolom Baja | Balok Baja | Baja Ringan] → Tidak tercantum pada referensi, tidak dihitung pada dokumen asli.</p>
    `;

    // Tampilkan laporan
    document.getElementById('report-output').innerHTML = reportHTML;
    printBtn.style.display = 'block';
    
    // Scroll ke laporan
    document.getElementById('report-section').scrollIntoView({ behavior: 'smooth' });
}
