// Funcionalidad del Panel de Vendedor
const Vendedor = {
  salesKey: "fs_sales_history",
  
  // Obtener historial de ventas
  getSalesHistory() {
    const today = new Date().toDateString();
    const allSales = JSON.parse(localStorage.getItem(this.salesKey) || "[]");
    return allSales.filter(sale => new Date(sale.date).toDateString() === today);
  },

  // Guardar venta en el historial
  saveSale(saleData) {
    const allSales = JSON.parse(localStorage.getItem(this.salesKey) || "[]");
    const sale = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...saleData
    };
    allSales.push(sale);
    localStorage.setItem(this.salesKey, JSON.stringify(allSales));
    return sale;
  },

  // Renderizar resumen del carrito
  renderCartSummary() {
    const cartItems = Cart.get();
    const summaryDiv = document.getElementById('cart-summary');
    const totalSpan = document.getElementById('total-amount');
    const processBtn = document.getElementById('process-sale-btn');

    if (cartItems.length === 0) {
      summaryDiv.innerHTML = '<p class="muted">No hay productos en el carrito</p>';
      totalSpan.textContent = '$0';
      processBtn.disabled = true;
      return;
    }

    summaryDiv.innerHTML = cartItems.map(item => `
      <div style="display: flex; justify-content: space-between; gap: 8px; padding: 8px 0; border-bottom: 1px dashed var(--border);">
        <div>
          <strong>${item.nombre}</strong><br/>
          <small>Cantidad: ${item.qty} × $${item.precio.toLocaleString('es-CL')}</small>
        </div>
        <div style="text-align: right;">
          <strong>$${(item.precio * item.qty).toLocaleString('es-CL')}</strong>
        </div>
      </div>
    `).join('');

    const total = Cart.total();
    totalSpan.textContent = `$${total.toLocaleString('es-CL')}`;
    processBtn.disabled = false;
  },

  // Calcular vuelto
  calculateChange() {
    const total = Cart.total();
    const received = parseFloat(document.getElementById('amount-received').value) || 0;
    const change = received - total;
    
    const changeDisplay = document.getElementById('change-display');
    const changeAmount = document.getElementById('change-amount');
    
    if (received > 0) {
      changeDisplay.style.display = 'block';
      changeAmount.textContent = change.toLocaleString('es-CL');
      
      if (change < 0) {
        changeDisplay.style.background = 'var(--bad)';
        changeDisplay.style.color = 'white';
        changeAmount.textContent = `Falta: $${Math.abs(change).toLocaleString('es-CL')}`;
      } else {
        changeDisplay.style.background = 'var(--primary-3)';
        changeDisplay.style.color = 'var(--ink)';
        changeAmount.textContent = change.toLocaleString('es-CL');
      }
    } else {
      changeDisplay.style.display = 'none';
    }
  },

  // Procesar venta
  processSale(event) {
    event.preventDefault();
    
    const cartItems = Cart.get();
    if (cartItems.length === 0) {
      alert('No hay productos en el carrito para procesar la venta.');
      return;
    }

    const formData = new FormData(event.target);
    const saleData = {
      customerName: formData.get('customerName'),
      customerEmail: formData.get('customerEmail') || null,
      paymentMethod: formData.get('paymentMethod'),
      amountReceived: parseFloat(formData.get('amountReceived')),
      totalAmount: Cart.total(),
      items: cartItems,
      notes: formData.get('saleNotes') || null
    };

    // Validaciones
    if (saleData.amountReceived < saleData.totalAmount) {
      alert('El monto recibido es menor al total de la venta.');
      return;
    }

    // Confirmar venta
    const change = saleData.amountReceived - saleData.totalAmount;
    const confirmMessage = `
¿Confirmar venta?

Cliente: ${saleData.customerName}
Total: $${saleData.totalAmount.toLocaleString('es-CL')}
Recibido: $${saleData.amountReceived.toLocaleString('es-CL')}
Vuelto: $${change.toLocaleString('es-CL')}
Método: ${this.getPaymentMethodName(saleData.paymentMethod)}
    `;

    if (!confirm(confirmMessage)) {
      return;
    }

    // Guardar venta
    const sale = this.saveSale(saleData);
    
    // Limpiar carrito
    Cart.clear();
    
    // Limpiar formulario
    this.clearSaleForm();
    
    // Actualizar vistas
    this.renderCartSummary();
    this.renderSalesHistory();
    
    // Mostrar confirmación
    alert(`✅ Venta procesada exitosamente!\n\nID de Venta: #${sale.id}\nCliente: ${sale.customerName}\nTotal: $${sale.totalAmount.toLocaleString('es-CL')}`);
  },

  // Obtener nombre del método de pago
  getPaymentMethodName(method) {
    const methods = {
      'efectivo': '💵 Efectivo',
      'tarjeta_debito': '💳 Tarjeta de Débito',
      'tarjeta_credito': '💳 Tarjeta de Crédito',
      'transferencia': '🏦 Transferencia Bancaria',
      'digital': '📱 Pago Digital'
    };
    return methods[method] || method;
  },

  // Limpiar formulario de venta
  clearSaleForm() {
    document.getElementById('sale-form').reset();
    document.getElementById('change-display').style.display = 'none';
  },

  // Renderizar historial de ventas
  renderSalesHistory() {
    const sales = this.getSalesHistory();
    const historyDiv = document.getElementById('sales-history');
    
    if (sales.length === 0) {
      historyDiv.innerHTML = '<p class="muted">No hay ventas registradas hoy</p>';
      return;
    }

    const totalSales = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    
    historyDiv.innerHTML = `
      <div style="margin-bottom: 15px; padding: 10px; background: var(--primary-3); border-radius: 8px;">
        <strong>Resumen del día:</strong> ${sales.length} ventas por un total de $${totalSales.toLocaleString('es-CL')}
      </div>
      <div style="max-height: 300px; overflow-y: auto;">
        ${sales.reverse().map(sale => `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border: 1px solid var(--border); border-radius: 8px; margin-bottom: 8px;">
            <div>
              <strong>#${sale.id}</strong> - ${sale.customerName}<br/>
              <small>${new Date(sale.date).toLocaleTimeString('es-CL')} • ${this.getPaymentMethodName(sale.paymentMethod)}</small>
            </div>
            <div style="text-align: right;">
              <strong>$${sale.totalAmount.toLocaleString('es-CL')}</strong><br/>
              <small>${sale.items.length} productos</small>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  // Inicializar funcionalidad
  init() {
    // Renderizar vistas iniciales
    this.renderCartSummary();
    this.renderSalesHistory();

    // Event listeners
    document.getElementById('sale-form').addEventListener('submit', (e) => this.processSale(e));
    
    document.getElementById('amount-received').addEventListener('input', () => {
      this.calculateChange();
    });

    // Actualizar cuando cambie el carrito (desde otras páginas)
    window.addEventListener('storage', (e) => {
      if (e.key === Cart.key) {
        this.renderCartSummary();
      }
    });
  }
};

// Función global para limpiar formulario
function clearSaleForm() {
  Vendedor.clearSaleForm();
}

// Inicializar cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
  Vendedor.init();
});
