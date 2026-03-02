import { useRef } from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { Download, X, Printer } from 'lucide-react';
import './QRModal.css';

interface QRModalProps {
    value: string;        // the employee_number or student_number
    label: string;        // e.g. "John Doe"
    subtitle: string;     // e.g. "EMP-001"
    onClose: () => void;
}

export default function QRModal({ value, label, subtitle, onClose }: QRModalProps) {
    const qrRef = useRef<HTMLDivElement>(null);

    const handleDownload = () => {
        const svg = qrRef.current?.querySelector('svg');
        if (!svg) return;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        const data = new XMLSerializer().serializeToString(svg);
        const img = new Image();

        img.onload = () => {
            canvas.width = 400;
            canvas.height = 500;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw QR centered
            const qrSize = 300;
            const qrX = (canvas.width - qrSize) / 2;
            ctx.drawImage(img, qrX, 30, qrSize, qrSize);

            // Draw text
            ctx.fillStyle = '#000000';
            ctx.font = 'bold 20px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(label, canvas.width / 2, 370);

            ctx.font = '16px Inter, sans-serif';
            ctx.fillStyle = '#555555';
            ctx.fillText(subtitle, canvas.width / 2, 400);

            ctx.font = '12px Inter, sans-serif';
            ctx.fillStyle = '#999999';
            ctx.fillText('CheckMate Attendance System', canvas.width / 2, 440);

            const link = document.createElement('a');
            link.download = `QR-${subtitle}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        };

        img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(data)));
    };

    const handlePrint = () => {
        const svg = qrRef.current?.querySelector('svg');
        if (!svg) return;

        const data = new XMLSerializer().serializeToString(svg);
        const win = window.open('', '_blank');
        if (!win) return;

        win.document.write(`
      <html>
        <head><title>QR Code - ${subtitle}</title></head>
        <body style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100vh; font-family:sans-serif; margin:0;">
          <div style="text-align:center;">
            ${data}
            <h2 style="margin:16px 0 4px;">${label}</h2>
            <p style="color:#555; margin:0;">${subtitle}</p>
            <p style="color:#999; font-size:12px; margin-top:16px;">CheckMate Attendance System</p>
          </div>
          <script>window.onload=function(){window.print();window.close();}<\/script>
        </body>
      </html>
    `);
        win.document.close();
    };

    return (
        <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                className="modal qr-modal"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between" style={{ marginBottom: 24 }}>
                    <h2 style={{ margin: 0 }}>QR Code</h2>
                    <button className="btn-icon" onClick={onClose}><X size={18} /></button>
                </div>

                <div className="qr-display" ref={qrRef}>
                    <QRCodeSVG
                        value={value}
                        size={220}
                        level="H"
                        includeMargin
                        bgColor="#ffffff"
                        fgColor="#000000"
                    />
                </div>

                <div className="qr-info">
                    <span className="qr-label">{label}</span>
                    <span className="qr-subtitle">{subtitle}</span>
                </div>

                <div className="modal-actions">
                    <button className="btn btn-ghost" onClick={handlePrint}>
                        <Printer size={16} /> Print
                    </button>
                    <button className="btn btn-primary" onClick={handleDownload}>
                        <Download size={16} /> Download PNG
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}
