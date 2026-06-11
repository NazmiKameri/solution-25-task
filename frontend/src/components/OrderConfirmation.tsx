import type { Order } from "../types";
import { formatMoney } from "../lib/money";
import { Card } from "./Card";

interface Props {
  order: Order;
  names?: Record<string, string>;
}

export function OrderConfirmation({ order, names }: Props) {
  return (
    <Card title="Order confirmed" className="confirmation">
      <p className="muted">
        Order <code>{order.id}</code> · {order.status}
      </p>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Unit price</th>
              <th>Line total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => {
              const lineTotal = (Math.round(Number(item.unitPrice) * 100) * item.quantity) / 100;
              return (
                <tr key={item.id}>
                  <td className="cell-strong">{names?.[item.productId] ?? item.productId}</td>
                  <td>{item.quantity}</td>
                  <td>{formatMoney(item.unitPrice)}</td>
                  <td>{formatMoney(lineTotal.toFixed(2))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="summary-total">
        <span>Total</span>
        <span className="summary-total__amount">{formatMoney(order.total)}</span>
      </div>
    </Card>
  );
}
