import React, { useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import type { DataTablePageEvent } from "primereact/datatable";
import { Column } from "primereact/column";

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
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);

  // fetch data from API when page changes
  useEffect(() => {
    async function fetchArtworks() {
      setLoading(true);
      const apiPage = page + 1; // API is 1-based, datatable is 0-based
      const url = `https://api.artic.edu/api/v1/artworks?page=${apiPage}&limit=${PAGE_SIZE}`;
      const response = await fetch(url);
      const data = await response.json();
      setArtworks(
        data.data.map((item: any) => ({
          id: item.id,
          title: item.title,
          place_of_origin: item.place_of_origin,
          artist_display: item.artist_display,
          inscriptions: item.inscriptions,
          date_start: item.date_start,
          date_end: item.date_end,
        }))
      );
      setTotalRecords(data.pagination.total);
      setLoading(false);
    }
    fetchArtworks();
  }, [page]);

  // triggered when user changes page
  const onPageChange = (event: DataTablePageEvent) => {
    if (typeof event.page === "number") {
      setPage(event.page);
    }
  };

  return (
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
    >
      <Column field="title" header="Title" />
      <Column field="place_of_origin" header="Place of Origin" />
      <Column field="artist_display" header="Artist" />
      <Column field="inscriptions" header="Inscription" />
      <Column field="date_start" header="Start Year" />
      <Column field="date_end" header="End Year" />
    </DataTable>
  );
};

export default ArtworksTable;
