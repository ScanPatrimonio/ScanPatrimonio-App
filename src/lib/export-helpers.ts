
import type { Asset } from "@/types";
import { Packer, Document, Paragraph, Table, TableRow, TableCell, AlignmentType, WidthType, BorderStyle } from "docx";
import { saveAs } from "file-saver";
import ExcelJS from "exceljs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


const headers: (keyof Asset | 'lastModifiedAtFormatted')[] = [
  "patrimonio",
  "descricao",
  "localizacao",
  "organograma",
  "condicao",
  "situacao",
  "plaquetaVerificada",
  "observacaoDescricao",
  "observacaoLocalizacao",
  "observacaoOrganograma",
  "observacaoCondicao",
  "isVerified",
  "lastModifiedBy",
  "lastModifiedAtFormatted",
];
const headerTitles = [
  "Patrimônio",
  "Descrição",
  "Localização",
  "Organograma",
  "Condição",
  "Situação",
  "Plaqueta Verificada",
  "Obs. Descrição",
  "Obs. Localização",
  "Obs. Organograma",
  "Obs. Condição",
  "Verificado",
  "Última Modificação Por",
  "Data da Modificação",
];

const downloadFile = (blob: Blob, filename: string) => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const getFormattedAssets = (assets: Asset[]) => {
    return assets.map(asset => {
        const formattedDate = asset.updatedAt ? new Date(asset.updatedAt).toLocaleString('pt-BR') : "";
        return {
            ...asset,
            lastModifiedAtFormatted: formattedDate,
        }
    })
}

export const exportToXLSX = async (assets: Asset[]) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Patrimônio");
  const data = getFormattedAssets(assets);

  // Adiciona o cabeçalho
  sheet.addRow(headerTitles);

  // Estilo do cabeçalho
  const headerRow = sheet.getRow(1);
  headerRow.eachCell((cell) => {
    cell.alignment = { vertical: "middle", horizontal: "center" };
    cell.font = { bold: true };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };
  });
  
  sheet.getCell('B1').alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };

  // Adiciona os dados
  data.forEach((asset) => {
    const rowData = headers.map((header) => {
      let value = asset[header as keyof typeof asset];
      if (header === 'isVerified') {
        value = asset.isVerified ? 'Sim' : 'Não';
      }
      return value ?? "";
    });
    sheet.addRow(rowData);
  });
  
  // Ajusta larguras de coluna e quebra de texto
  sheet.columns = headerTitles.map((title, i) => {
      const key = headers[i] as keyof Asset;
      let width = 20; // default width
      if (key === 'descricao') {
          width = 60;
      } else {
           const maxLength = Math.max(
              title.length,
              ...data.map(asset => String(asset[key as keyof typeof asset] ?? '').length)
            );
            width = maxLength + 5;
      }

      return {
          header: title,
          key: key,
          width: width,
      };
  });
  
  // Habilita quebra de texto na coluna de descrição
  sheet.getColumn('descricao').alignment = { wrapText: true, vertical: 'top' };


  // Gera o arquivo
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  saveAs(blob, "patrimonio.xlsx");
};


const arrayToCSV = (data: (Asset & {lastModifiedAtFormatted: string})[]) => {
  const csvRows = [
    headerTitles.join(","),
    ...data.map((row) =>
      headers
        .map((fieldName) => {
          let value;
          if (fieldName === 'isVerified') {
              value = row.isVerified ? 'Sim' : 'Não';
          } else {
              value = String(row[fieldName as keyof typeof row] || "");
          }
          const escaped = value.replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(",")
    ),
  ];
  return csvRows.join("\n");
};

export const exportToCSV = (assets: Asset[]) => {
  const data = getFormattedAssets(assets);
  const csvString = arrayToCSV(data);
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  downloadFile(blob, "patrimonio.csv");
};

export const exportToTXT = (assets: Asset[]) => {
  const data = getFormattedAssets(assets);
  const txtString = arrayToCSV(data); // Using same logic as CSV for TXT
  const blob = new Blob([txtString], { type: "text/plain;charset=utf-8;" });
  downloadFile(blob, "patrimonio.txt");
};

export const exportToPDF = (assets: Asset[], mode: 'preview' | 'download' = 'preview') => {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const totalPagesExp = "{total_pages_count_string}";

  const pdfHeaderTitles = [
    "Patrimônio",
    "Descrição",
    "Localização",
    "Condição",
    "Situação",
  ];
  
  const groups = assets.reduce<Record<string, Asset[]>>((acc, a) => {
    const key = a.organograma || "Sem Organograma";
    if (!acc[key]) acc[key] = [];
    acc[key].push(a);
    return acc;
  }, {});

  const margin = 10;
  const usableWidth = doc.internal.pageSize.getWidth() - margin * 2;
  const columnStyles = {
    0: { cellWidth: usableWidth * 0.15 },
    1: { cellWidth: usableWidth * 0.35 },
    2: { cellWidth: usableWidth * 0.20 },
    3: { cellWidth: usableWidth * 0.15 },
    4: { cellWidth: usableWidth * 0.15 },
  };
  
  let isFirstTable = true;
  let finalY = 15;

  for (const [org, items] of Object.entries(groups)) {
    const bodyData = items.map((asset) => [
      asset.patrimonio,
      asset.descricao,
      asset.localizacao,
      asset.condicao,
      asset.situacao,
    ]);

    const startY = isFirstTable ? 15 : finalY + 10;
    isFirstTable = false;

    autoTable(doc, {
      startY: startY,
      head: [
        [{ 
          content: `Organograma: ${org}`, 
          colSpan: pdfHeaderTitles.length, 
          styles: { 
            halign: 'left', 
            fillColor: [240, 240, 240], 
            textColor: 20, 
            fontStyle: 'bold' 
          } 
        }],
        pdfHeaderTitles,
      ],
      body: bodyData,
      styles: {
        fontSize: 8,
        cellPadding: 2,
      },
      headStyles: {
        fillColor: [255, 255, 255],
        textColor: 20,
        fontStyle: 'bold',
        halign: 'left',
      },
      columnStyles: columnStyles,
      theme: 'plain',
      pageBreak: 'auto',
      didDrawPage: (data) => {
        const pageHeight = doc.internal.pageSize.getHeight();
        const pageWidth = doc.internal.pageSize.getWidth();

        doc.saveGraphicsState();
        
        let footerText = `Página ${data.pageNumber}`;
        if (typeof doc.putTotalPages === "function") {
          footerText += ` de ${totalPagesExp}`;
        }
        
        const paddedText = " ".repeat(25) + footerText;
        
        doc.setFontSize(8);
        doc.setFont("courier", "normal");
        doc.text(paddedText, pageWidth / 2, pageHeight - 5, { align: "center" });

        doc.restoreGraphicsState();
      },
    });
    finalY = (doc as any).lastAutoTable.finalY;
  }

  if (typeof doc.putTotalPages === 'function') {
    doc.putTotalPages(totalPagesExp);
  }
  
  if (mode === 'preview') {
    window.open(doc.output("bloburl"), "_blank");
  } else {
    doc.save("relatorio_patrimonio.pdf");
  }
};


export const exportToDOCX = async (assets: Asset[]) => {
  const data = getFormattedAssets(assets);
  const tableRows = [
    new TableRow({
        children: headerTitles.map(title => new TableCell({
            children: [new Paragraph({ text: title, alignment: AlignmentType.CENTER })],
            borders: {
                top: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
                bottom: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
                left: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
                right: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
            },
            width: {
              size: title === "Descrição" ? 30 : "auto", // Percentage width
              type: WidthType.PERCENTAGE,
            },
        })),
        tableHeader: true,
    }),
    ...data.map(asset => new TableRow({
        children: headers.map(header => {
            let value;
            if (header === 'isVerified') {
                value = asset.isVerified ? 'Sim' : 'Não';
            } else {
                value = String(asset[header as keyof typeof asset] || "");
            }
            return new TableCell({
                children: [new Paragraph(value)],
                borders: {
                    top: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
                    bottom: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
                    left: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
                    right: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
                },
            });
        }),
    })),
  ];

  const table = new Table({
      rows: tableRows,
      width: {
          size: 100,
          type: WidthType.PERCENTAGE,
      },
  });

  const doc = new Document({
      sections: [{
          children: [table],
      }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, "patrimonio.docx");
};
