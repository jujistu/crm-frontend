import ExcelJS from 'exceljs';

export interface ContactExportData {
  name: string;
  email: string;
  phone: string;
  birthday: string;
  client: string;
  accountManager: string;
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/** Download contacts as a CSV file (browser). */
export function exportToCSV(
  data: ContactExportData[],
  filename: string = 'clientele',
) {
  const header = ['Name', 'Email', 'Phone', 'Birthday', 'Client', 'Account Manager'];
  const lines = [
    header.map(escapeCsvCell).join(','),
    ...data.map((row) =>
      [
        row.name,
        row.email,
        row.phone,
        row.birthday,
        row.client,
        row.accountManager,
      ]
        .map(escapeCsvCell)
        .join(','),
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const name = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export const exportToXLSX = async (
  data: ContactExportData[],
  filename: string = 'clientele.xlsx',
) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Clientele');

  // Define columns
  worksheet.columns = [
    { header: 'Name', key: 'name', width: 20 },
    { header: 'Email', key: 'email', width: 25 },
    { header: 'Phone', key: 'phone', width: 15 },
    { header: 'Birthday', key: 'birthday', width: 15 },
    { header: 'Client', key: 'client', width: 20 },
    { header: 'Account Manager', key: 'accountManager', width: 20 },
  ];

  // Add rows
  data.forEach((item) => {
    worksheet.addRow({
      ...item,
      // ensure birthday is a Date object for formatting
      birthday: item.birthday ? new Date(item.birthday) : '',
    });
  });

  // 🔥 Header styling
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true };

  // 🔥 Freeze header row
  worksheet.views = [{ state: 'frozen', ySplit: 1 }];

  // 🔥 Date formatting (VERY IMPORTANT)
  worksheet.getColumn('birthday').numFmt = 'yyyy-mm-dd';

  // 🔥 Add borders to all cells
  worksheet.eachRow((row) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
  });

  // Generate file
  const buffer = await workbook.xlsx.writeBuffer();

  // Download in browser
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
};
