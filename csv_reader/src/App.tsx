import { useState, ChangeEvent } from "react";

type RowData = {
  [key: string]: string;
};

export default function CsvUploader() {
  const [data, setData] = useState<RowData[]>([]);
  const [filteredData, setFilteredData] = useState<RowData[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [filters, setFilters] = useState<{ [key: string]: string }>({});

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e) => {
      const text = e.target?.result as string;
      parseCSV(text);
    };

    reader.readAsText(file);
  };

  const parseCSV = (text: string) => {
    const rows = text.trim().split("\n");

    const csvHeaders = rows[0]
      .split(",")
      .map((header) => header.trim());

    const parsedData: RowData[] = rows.slice(1).map((row) => {
      const values = row.split(",");

      const rowObject: RowData = {};

      csvHeaders.forEach((header, index) => {
        rowObject[header] = values[index]?.trim() || "";
      });

      return rowObject;
    });

    setHeaders(csvHeaders);
    setData(parsedData);
    setFilteredData(parsedData);
  };

  const handleFilterChange = (header: string, value: string) => {
    const updatedFilters = {
      ...filters,
      [header]: value,
    };

    setFilters(updatedFilters);

    const filtered = data.filter((row) => {
      return headers.every((key) => {
        const filterValue = updatedFilters[key];

        if (!filterValue) return true;

        return row[key]
          ?.toLowerCase()
          .includes(filterValue.toLowerCase());
      });
    });

    setFilteredData(filtered);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto bg-slate-800 shadow-2xl rounded-3xl p-6 border border-slate-700">
        
        <h1 className="text-3xl font-bold mb-6 text-center text-white">
          CSV Upload & Filter Dashboard
        </h1>

        <div className="mb-6">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="w-full text-white bg-slate-700 border border-slate-600 rounded-xl p-3"
          />
        </div>

        {headers.length > 0 && (
          <div className="overflow-auto rounded-2xl max-h-[70vh] border border-slate-700">
            <table className="w-full text-sm overflow-hidden rounded-2xl">
              
              <thead className="sticky top-0 z-10">
                <tr className="bg-slate-700 text-white">
                  {headers.map((header) => (
                    <th
                      key={header}
                      className="px-2 py-2 text-left border-b border-slate-600 whitespace-nowrap"
                    >
                      <div className="flex flex-col gap-2">
                        <span className="font-semibold">{header}</span>

                        <input
                          type="text"
                          placeholder={`Filter`}
                          value={filters[header] || ""}
                          onChange={(e) =>
                            handleFilterChange(header, e.target.value)
                          }
                          className="bg-slate-800 border border-slate-600 rounded-md px-2 py-1 text-xs text-white outline-none w-full min-w-[100px]"
                        />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((row, rowIndex) => (
                    <tr
                      key={rowIndex}
                      className="text-slate-200 hover:bg-slate-700 transition"
                    >
                      {headers.map((header) => (
                        <td
                          key={header}
                          className="px-2 py-2 border-b border-slate-700 whitespace-nowrap"
                        >
                          {row[header]}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={headers.length}
                      className="text-center py-6 text-slate-300"
                    >
                      No matching records found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        )}
      </div>
    </div>
  );
}