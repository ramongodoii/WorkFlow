"use client"

import type { Budget, Client } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/utils-format"

const companyInfo = {
  name: "Sua Empresa",
  document: "00.000.000/0001-00",
  address: "Rua Exemplo, 123 - Centro",
  city: "São Paulo - SP",
  phone: "(11) 99999-9999",
  email: "contato@suaempresa.com",
}

export function generateBudgetPDF(budget: Budget, client: Client | undefined) {
  const total = budget.items.reduce((acc, item) => acc + item.hours * item.rate, 0)

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Orçamento - ${budget.projectName}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          color: #1a1a2e;
          background: #fff;
          padding: 40px;
          max-width: 800px;
          margin: 0 auto;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 40px;
          padding-bottom: 20px;
          border-bottom: 2px solid #e5e7eb;
        }
        .company-info h1 {
          font-size: 24px;
          font-weight: 700;
          color: #3b5bdb;
          margin-bottom: 8px;
        }
        .company-info p {
          font-size: 13px;
          color: #6b7280;
          line-height: 1.6;
        }
        .budget-meta {
          text-align: right;
        }
        .budget-meta h2 {
          font-size: 28px;
          font-weight: 700;
          color: #1a1a2e;
          margin-bottom: 8px;
        }
        .budget-meta p {
          font-size: 13px;
          color: #6b7280;
        }
        .client-section {
          background: #f9fafb;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 30px;
        }
        .client-section h3 {
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #6b7280;
          margin-bottom: 8px;
        }
        .client-section p {
          font-size: 15px;
          color: #1a1a2e;
          line-height: 1.6;
        }
        .project-title {
          font-size: 20px;
          font-weight: 600;
          color: #1a1a2e;
          margin-bottom: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        th {
          background: #f9fafb;
          text-align: left;
          padding: 12px 16px;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #6b7280;
          border-bottom: 2px solid #e5e7eb;
        }
        th:last-child {
          text-align: right;
        }
        td {
          padding: 16px;
          border-bottom: 1px solid #e5e7eb;
          font-size: 14px;
        }
        td:last-child {
          text-align: right;
          font-weight: 500;
        }
        .total-row {
          background: #3b5bdb;
          color: white;
        }
        .total-row td {
          border-bottom: none;
          font-weight: 600;
          font-size: 16px;
        }
        .notes {
          background: #f9fafb;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 30px;
        }
        .notes h3 {
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #6b7280;
          margin-bottom: 8px;
        }
        .notes p {
          font-size: 14px;
          color: #4b5563;
          line-height: 1.6;
          white-space: pre-wrap;
        }
        .validity {
          text-align: center;
          padding: 20px;
          background: #fef3c7;
          border-radius: 8px;
          margin-bottom: 30px;
        }
        .validity p {
          color: #92400e;
          font-size: 14px;
        }
        .footer {
          text-align: center;
          color: #9ca3af;
          font-size: 12px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
        }
        @media print {
          body {
            padding: 20px;
          }
          .no-print {
            display: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-info">
          <h1>${companyInfo.name}</h1>
          <p>
            ${companyInfo.document}<br>
            ${companyInfo.address}<br>
            ${companyInfo.city}<br>
            ${companyInfo.phone}<br>
            ${companyInfo.email}
          </p>
        </div>
        <div class="budget-meta">
          <h2>ORÇAMENTO</h2>
          <p>
            Nº ${budget.id.slice(-6).toUpperCase()}<br>
            Data: ${formatDate(budget.createdAt)}
          </p>
        </div>
      </div>

      <div class="client-section">
        <h3>Cliente</h3>
        <p>
          <strong>${client?.name || "Cliente não especificado"}</strong><br>
          ${client?.email || ""}<br>
          ${client?.phone || ""}<br>
          ${client?.company ? `${client.company}` : ""}
        </p>
      </div>

      <h2 class="project-title">Projeto: ${budget.projectName}</h2>

      <table>
        <thead>
          <tr>
            <th>Descrição</th>
            <th>Horas</th>
            <th>Valor/Hora</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${budget.items
            .map(
              (item) => `
            <tr>
              <td>${item.description}</td>
              <td>${item.hours}h</td>
              <td>${formatCurrency(item.rate)}</td>
              <td>${formatCurrency(item.hours * item.rate)}</td>
            </tr>
          `,
            )
            .join("")}
          <tr class="total-row">
            <td colspan="3">TOTAL</td>
            <td>${formatCurrency(total)}</td>
          </tr>
        </tbody>
      </table>

      ${
        budget.notes
          ? `
        <div class="notes">
          <h3>Observações</h3>
          <p>${budget.notes}</p>
        </div>
      `
          : ""
      }

      <div class="validity">
        <p><strong>Este orçamento é válido até ${formatDate(budget.validUntil)}</strong></p>
      </div>

      <div class="footer">
        <p>Documento gerado em ${formatDate(new Date().toISOString())} | ${companyInfo.name}</p>
      </div>
    </body>
    </html>
  `

  const printWindow = window.open("", "_blank")
  if (printWindow) {
    printWindow.document.write(html)
    printWindow.document.close()
    setTimeout(() => {
      printWindow.print()
    }, 250)
  }
}
