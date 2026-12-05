import { STATUS_PEDIDO, STATUS_TROCA } from '../data/mock'

const MAP = {
  [STATUS_PEDIDO.ABERTO]: 'b-proc',
  [STATUS_PEDIDO.PROCESSAMENTO]: 'b-proc',
  [STATUS_PEDIDO.PAGO]: 'b-aprov',
  [STATUS_PEDIDO.TRANSITO]: 'b-transp',
  [STATUS_PEDIDO.ENTREGUE]: 'b-entregue',
  [STATUS_PEDIDO.CANCELADO]: 'b-reprov',
  [STATUS_TROCA.SOLICITADA]: 'b-troca',
  [STATUS_TROCA.ACEITA]: 'b-troca',
  [STATUS_TROCA.NEGADA]: 'b-reprov',
  [STATUS_TROCA.ITEM_ENVIADO]: 'b-transp',
  [STATUS_TROCA.ITEM_RECEBIDO]: 'b-troca',
  [STATUS_TROCA.PROCESSADA]: 'b-aprov',
}

export default function StatusBadge({ status }) {
  return <span className={`badge ${MAP[status] || 'b-proc'}`}>{status}</span>
}
