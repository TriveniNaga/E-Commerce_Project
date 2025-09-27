import React from 'react';
import { useLocation } from 'react-router-dom';
import './CSS/Receipt.css';

const Receipt = () => {
  const location = useLocation();
  const { items, total } = location.state || {};

  return (
    <div className="receipt">
      <h1>Order Receipt</h1>
      {items && items.length > 0 ? (
        <>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={index}>
                  <td>{item.name}</td>
                  <td>{item.quantity}</td>
                  <td>${item.price}</td>
                  <td>${item.price * item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h2>Grand Total: ${total}</h2>
        </>
      ) : (
        <p>No order details found.</p>
      )}
    </div>
  );
};

export default Receipt;
