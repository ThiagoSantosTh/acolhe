import { useState, useMemo } from 'react';
import { QrCode, Copy } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Modal } from '../../components/Modal';
import { brl, fmtDay } from '../../data';
import { payStatus, PAY_TONE, PAY_LABEL } from '../../lib/payments';
import { useStore } from '../../store';
import { QR } from './QR';

export function PatientPayments() {
  const { s, d, toast } = useStore();
  const [pix, setPix] = useState<string | null>(null);
  const list = s.payments.filter(p => p.pat === 'p1').sort((a, b) => b.due.localeCompare(a.due));
  const pend = list.filter(p => payStatus(p) !== 'pago');
  const p = list.find(x => x.id === pix);
  const code = useMemo(
    () =>
      '00020126580014BR.GOV.BCB.PIX0136acolhe-clinicas-' +
      (pix || '').padEnd(8, '0') +
      '5204000053039865802BR',
    [pix],
  );
  return (
    <main className="screen narrow">
      <section className="pay-hero">
        <span>Em aberto</span>
        <b>{brl(pend.reduce((x, y) => x + y.value, 0))}</b>
        <small>
          {pend.length ? `${pend.length} cobrança(s) · consultas particulares` : 'Tudo em dia ✓'}
        </small>
      </section>
      <ul className="pay-list">
        {list.map(x => {
          const st = payStatus(x);
          return (
            <li key={x.id} className="card pay">
              <div className="grow">
                <b>{x.desc}</b>
                <small>
                  {st === 'pago'
                    ? `Pago em ${fmtDay(x.paidAt!)} · ${x.method}`
                    : `Vence ${fmtDay(x.due)}`}
                </small>
              </div>
              <div className="pay-r">
                <b>{brl(x.value)}</b>
                <Badge tone={PAY_TONE[st]}>{PAY_LABEL[st]}</Badge>
              </div>
              {st !== 'pago' && (
                <button className="btn primary sm" onClick={() => setPix(x.id)}>
                  <QrCode size={16} />
                  Pagar com Pix
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="muted sm center">Consultas pelo SUS e convênios não geram cobrança.</p>
      <Modal
        open={!!p}
        onClose={() => setPix(null)}
        title="Pagar com Pix"
        id="pix"
        foot={
          <button
            className="btn primary block"
            onClick={() => {
              d({ t: 'pay', id: p!.id, method: 'Pix' });
              toast('Pagamento confirmado. Obrigado!', true);
              setPix(null);
            }}
          >
            Já paguei
          </button>
        }
      >
        {p && (
          <div className="pix">
            <b className="pix-v">{brl(p.value)}</b>
            <span className="muted">{p.desc}</span>
            <QR seed={code} />
            <div className="copy">
              <code>{code.slice(0, 34)}…</code>
              <button
                className="btn sm soft"
                onClick={() => {
                  try {
                    navigator.clipboard.writeText(code);
                  } catch {
                    /* */
                  }
                  toast('Código Pix copiado');
                }}
              >
                <Copy size={14} />
                Copiar
              </button>
            </div>
            <small className="muted">
              Abra o app do seu banco, escolha Pix › Ler QR code ou Copia e cola.
            </small>
          </div>
        )}
      </Modal>
    </main>
  );
}
