import React, { useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import type { DataTablePageEvent } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";

interface Artwork {
  id: string;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string | null;
  date_start: number | null;
  date_end: number | null;
}

const PAGE_SIZE = 10;

const ArtworksTable: React.FC = () => {
  // state to hold artworks on current page
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  // total count of artworks from API
  const [totalRecords, setTotalRecords] = useState(0);
  // loading state for fetching data
  const [loading, setLoading] = useState(false);
  // current page number, zero based
  const [page, setPage] = useState(0);

  // map to persist selected rows by ID
  const [selectedRows, setSelectedRows] = useState<Map<string, Artwork>>(
    new Map()
  );

  // rows selected on current page (this controls what is checked)
  const [currentPageSelection, setCurrentPageSelection] = useState<Artwork[]>(
    []
  );

  // show or hide dropdown panel near "title" header
  const [showPanel, setShowPanel] = useState(false);
  // input value for number of rows to select in the dropdown
  const [rowsInput, setRowsInput] = useState("");

  // function to fetch data when page or selectedRows change
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const apiPage = page + 1;
      const url = `https://api.artic.edu/api/v1/artworks?page=${apiPage}&limit=${PAGE_SIZE}`;
      const response = await fetch(url);
      const data = await response.json();
      // map raw data to artwork objects
      const mappedData: Artwork[] = data.data.map((item: any) => ({
        id: item.id,
        title: item.title,
        place_of_origin: item.place_of_origin,
        artist_display: item.artist_display,
        inscriptions: item.inscriptions,
        date_start: item.date_start,
        date_end: item.date_end,
      }));
      setArtworks(mappedData);
      setTotalRecords(data.pagination.total);
      setLoading(false);

      // calculate which rows should be selected on this page
      const newPageSelection = mappedData.filter((row) =>
        selectedRows.has(row.id)
      );
      setCurrentPageSelection(newPageSelection);
    }
    fetchData();
  }, [page, selectedRows]);

  // called when paginator page changes
  const onPageChange = (event: DataTablePageEvent) => {
    if (typeof event.page === "number") {
      setPage(event.page);
    }
  };

  // update selectedRows map when user toggles selection
  const onSelectionChange = (e: { value: Artwork[] }) => {
    const newSelected = new Map(selectedRows);
    // add newly selected
    e.value.forEach((row) => {
      newSelected.set(row.id, row);
    });
    // remove those unselected on current page
    artworks.forEach((row) => {
      if (!e.value.some((selected) => selected.id === row.id)) {
        newSelected.delete(row.id);
      }
    });
    setSelectedRows(newSelected);
    setCurrentPageSelection(e.value);
  };

  // show alert showing all selected rows
  const onSubmit = () => {
    const selectedArray = Array.from(selectedRows.values());
    alert(
      `Submitted rows: ${selectedArray.length}\n` +
        selectedArray.map((r) => r.title).join("\n")
    );
  };

  // select top N rows from input in the dropdown
  const onCustomSelectSubmit = () => {
    const n = Number(rowsInput);
    const newSelections = artworks.slice(0, Math.min(n, artworks.length));
    onSelectionChange({ value: newSelections });
    setShowPanel(false);
    setRowsInput("");
  };

  // header for title column with arrow and dropdown input + submit button
  const titleHeaderTemplate = () => (
    <div
      style={{ position: "relative", display: "flex", alignItems: "center" }}
    >
      <span style={{ marginRight: 6 }}>Title</span>
      <span
        style={{
          cursor: "pointer",
          fontSize: 16,
          userSelect: "none",
          transform: showPanel ? "rotate(180deg)" : undefined,
        }}
        onClick={() => setShowPanel((p) => !p)}
      >
        ▼
      </span>
      {showPanel && (
        <div
          style={{
            position: "absolute",
            top: 26,
            left: 0,
            background: "#fff",
            border: "1.5px solid #bbb",
            borderRadius: 7,
            padding: 12,
            boxShadow: "0 4px 24px #aaa2",
            zIndex: 10,
            minWidth: 170,
          }}
        >
          <input
            type="text"
            placeholder="Enter numbers (1,2,3)"
            value={rowsInput}
            onChange={(e) =>
              setRowsInput(e.target.value.replace(/[^0-9,]/g, ""))
            }
            style={{ width: 130, fontSize: 15, marginBottom: 8 }}
          />
          <div>
            <Button
              label="Submit"
              style={{
                width: "100%",
                marginTop: 6,
                border: "1px solid #333",
                background: "#eee",
                color: "#111",
                borderRadius: 5,
              }}
              onClick={onCustomSelectSubmit}
            />
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* submit button above the table */}
      <div
        style={{
          marginBottom: "0.5rem",
          backgroundColor: "#f0f0f0",
          padding: "0.5rem",
          display: "inline-block",
          borderRadius: "4px",
        }}
      >
        <Button
          label={`Submit (${selectedRows.size} selected)`}
          onClick={onSubmit}
          disabled={selectedRows.size === 0}
          style={{
            color: "#000",
            fontWeight: "bold",
            borderColor: "#333",
            backgroundColor: "#fff",
          }}
        />
      </div>

      {/* main data table */}
      <DataTable
        value={artworks}
        paginator
        rows={PAGE_SIZE}
        totalRecords={totalRecords}
        loading={loading}
        first={page * PAGE_SIZE}
        onPage={onPageChange}
        lazy
        responsiveLayout="scroll"
        selection={currentPageSelection}
        onSelectionChange={onSelectionChange}
        selectionMode="checkbox"
        dataKey="id"
      >
        <Column selectionMode="multiple" headerStyle={{ width: "3em" }} />
        <Column field="title" header={titleHeaderTemplate} />
        <Column field="place_of_origin" header="Place of Origin" />
        <Column field="artist_display" header="Artist" />
        <Column field="inscriptions" header="Inscription" />
        <Column field="date_start" header="Start Year" />
        <Column field="date_end" header="End Year" />
      </DataTable>
    </>
  );
};

export default ArtworksTable;
