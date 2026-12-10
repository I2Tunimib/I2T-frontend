import deferMounting from "@components/HOC";
import TableListView from "@components/kit/TableListView/TableListView";
import TableGridView from "@components/kit/TableGridView/TableGridView";
import GraphSnapshotTaker from "@components/kit/GraphSnapshotTaker/GraphSnapshotTaker";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
} from "@tanstack/react-table";
import { useAppDispatch, useAppSelector } from "@hooks/store";
import {
  ReadMoreRounded,
  AssignmentTurnedInOutlined,
  AccountTreeRounded,
  LockOutlined,
  LockOpenOutlined,
  BubbleChartRounded,
  EditOutlined,
} from "@mui/icons-material";
import { updateCurrentTable, updateUI } from "@store/slices/table/table.slice";
import { getTable, getDependencies, saveTable } from "@store/slices/table/table.thunk";
import { selectComplianceDialogStatus } from "@store/slices/table/table.selectors";
import ComplianceDialog from "@pages/Viewer/TableViewer/ComplianceDialog";
import GraphDialog from "@pages/Viewer/TableViewer/GraphDialog";
import DependenciesPanel from "@pages/Viewer/TableViewer/DependenciesPanel";
import TableAclDialog from "@components/core/TableAclDialog/TableAclDialog";
import {
  Button,
  Box,
  CircularProgress,
  IconButton,
  LinearProgress,
  Link as MatLink,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Pagination,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { InlineInput } from "@components/kit";
import { ID } from "@store/interfaces/store";
import {
  selectCurrentDatasetTables,
  selectGetTablesDatasetStatus,
  selectDatasets,
} from "@store/slices/datasets/datasets.selectors";
import { selectIsLoggedIn } from "@store/slices/auth/auth.selectors";
import { getTablesByDataset } from "@store/slices/datasets/datasets.thunk";
import React, { FC, useCallback, useEffect, useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useDynamicGridPageSize } from '@services/utils/dynamicPageSize';
import globalStyles from "@styles/globals.module.scss";
import styles from "@components/kit/TableListView/TableListView.module.scss";
import { useSnackbar } from "notistack";
import datasetAPI from "@services/api/datasets";
import { useTableCollection } from "../useTableCollection";
import W3CViewer from "../../Viewer/W3CViewer/W3CViewer";

interface FooterProps {
  pageIndex: number;
  pageCount: number;
  gotoPage: (index: number) => void;
  nextPage: () => void;
  previousPage: () => void;
}

const Footer: FC<FooterProps> = ({
  pageIndex,
  pageCount,
  gotoPage,
  nextPage,
  previousPage,
}) => {
  const handleChange = (event: any, page: number) => {
    gotoPage(page - 1);
  };

  return (
    <div className={styles.FooterContainer}>
      <Pagination
        onChange={handleChange}
        count={pageCount}
        page={pageIndex + 1}
        showFirstButton
        showLastButton
      />
    </div>
  );
};

interface TablesProps {
  onSelectionChange: (
    state: { kind: "dataset" | "table"; rows: any[] } | null,
  ) => void;
  viewType: "list" | "grid" | "raw";
  selectedRows?: any[];
}

const DeferredTable = deferMounting(TableListView);

const Tables: FC<TablesProps> = ({ onSelectionChange, viewType, selectedRows = [] }) => {
  const { columns, rows } = useTableCollection(selectCurrentDatasetTables);
  const { datasetId } = useParams<{ datasetId: ID }>();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector(selectGetTablesDatasetStatus);
  const isComplianceOpen = useAppSelector(selectComplianceDialogStatus);

  const [snapshots, setSnapshots] = useState<Record<string, string>>({});
  const [selectedTableId, setSelectedTableId] = useState<string | undefined>(undefined,);
  const [isLoadingTableData, setIsLoadingTableData] = useState(false);
  const [isDependenciesPanelOpen, setIsDependenciesPanelOpen] = useState(false);
  const [isLoadingDeps, setIsLoadingDeps] = useState(false);
  const [aclTableId, setAclTableId] = useState<string | undefined>(undefined);
  const [highlightedTableId, setHighlightedTableId] = useState<
    string | undefined
  >(undefined);

  const rowSelection = useMemo(() => {
    const selection: Record<string, boolean> = {};
    rows.forEach((row, index) => {
      if (selectedRows.some((selected) => selected.id === row.id)) {
        selection[index] = true;
      }
    });
    return selection;
  }, [rows, selectedRows]);

  useEffect(() => {
    if (!isComplianceOpen && !isDependenciesPanelOpen) {
      setHighlightedTableId(undefined);
    }
  }, [isComplianceOpen, isDependenciesPanelOpen]);

  const isGridReady = useMemo(() => {
    const targetRows = selectedRows.length > 0 ? selectedRows : rows;
    if (targetRows.length === 0) return true;
    return targetRows.every((t) => !!snapshots[t.id]);
  }, [selectedRows, snapshots]);

  const totalItems = selectedRows.length > 0 ? selectedRows.length : rows.length;

  const dynamicPageSize = useDynamicGridPageSize({
    containerId: "table-grid-view",
    gridId: "table-grid",
    footerId: "grid-footer",
    itemSelector: "#table-grid > *",
    minCardWidth: 320,
    gap: 20,
    fallbackCardHeight: 440,
    minPageSize: 3,
    maxPageSize: 50,
    depsKey: `${viewType}-${isGridReady}-${totalItems}`,
  });

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: dynamicPageSize,
  });

  useEffect(() => {
    setPagination((prev) => {
      const maxPageIndex = Math.max(0, Math.ceil(totalItems / dynamicPageSize) - 1);
      const nextPageIndex = Math.min(prev.pageIndex, maxPageIndex);
      if (prev.pageSize === dynamicPageSize && prev.pageIndex === nextPageIndex) {
        return prev;
      }
      return {
        pageIndex: nextPageIndex,
        pageSize: dynamicPageSize,
      };
    });
  }, [dynamicPageSize, totalItems]);

  const table = useReactTable({
    data: selectedRows.length > 0 ? selectedRows : rows,
    columns: [],
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: { pagination },
    onPaginationChange: setPagination,
  });

  const auth = useAppSelector(selectIsLoggedIn);
  const currentUserId = auth?.user?.id;

  // Get current dataset to check ownership
  const { rows: datasetRows } = useTableCollection(selectDatasets);
  const currentDataset = datasetRows.find(
    (r: any) => String(r.id) === String(datasetId),
  );
  const isDatasetOwner =
    currentUserId !== undefined &&
    currentDataset !== undefined &&
    String(currentUserId) === String((currentDataset as any).userId);

  useEffect(() => {
    dispatch(getTablesByDataset({ datasetId }));
  }, [datasetId]);

  const handleRowSelection = (rowsSelected: any[]) => {
    if (rowsSelected.length === 0) {
      onSelectionChange(null);
    } else {
      onSelectionChange({ kind: "table", rows: rowsSelected });
    }
  };

  const handleSnapshotReady = (tableId: string, imgUrl: string) => {
    setSnapshots((prev) => ({ ...prev, [tableId]: imgUrl }));
  };

  const getTablePermission = useCallback(
    (tableRow: any): "rw" | "ro" => {
      if (isDatasetOwner) return "rw";
      if (currentUserId) {
        const uid = String(currentUserId);
        const tableEditors: string[] = tableRow?.editors?.map(String) ?? [];
        const tableViewers: string[] = tableRow?.viewers?.map(String) ?? [];
        if (tableEditors.includes(uid)) return "rw";
        if (tableViewers.includes(uid)) return "ro";
        const datasetEditors: string[] =
          (currentDataset as any)?.editors?.map(String) ?? [];
        const datasetViewers: string[] =
          (currentDataset as any)?.viewers?.map(String) ?? [];
        if (datasetEditors.includes(uid)) return "rw";
        if (datasetViewers.includes(uid)) return "ro";
      }
      return "ro";
    },
    [isDatasetOwner, currentUserId, currentDataset],
  );

  const rowPropGetter = useCallback(
    (row: any) => {
      if (String(row.original?.id) === String(highlightedTableId)) {
        return { style: { backgroundColor: "rgba(25, 118, 210, 0.08)" } };
      }
      return {};
    },
    [highlightedTableId],
  );

  const Actions = useCallback(
    ({ mediaMatch, row, targetView }) => {
      const viewMode = targetView || (viewType === "grid" ? "graph" : "table");
      const perm = getTablePermission(row.original);
      return (
        <Stack
          direction="row"
          gap="5px"
          alignItems="center"
          className={globalStyles.Actions}
        >
          <Tooltip title={perm === "rw" ? "Read & Write" : "Read Only"}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                color: perm === "rw" ? "success.main" : "action.disabled",
              }}
            >
              {perm === "rw" ? (
                <LockOpenOutlined fontSize="small" />
              ) : (
                <LockOutlined fontSize="small" />
              )}
            </Box>
          </Tooltip>
          {viewType !== "list" &&
            (mediaMatch ? (
              <IconButton
                color="primary"
                size="small"
                component={Link}
                to={`/datasets/${datasetId}/tables/${row.original.id}?view=${viewMode}`}
              >
                <ReadMoreRounded />
              </IconButton>
            ) : (
              <Button
                size="small"
                component={Link}
                to={`/datasets/${datasetId}/tables/${row.original.id}?view=${viewMode}`}
                endIcon={<ReadMoreRounded />}
                classes={{ endIcon: globalStyles.IconButton }}
              >
                Explore
              </Button>
            ))}
          {viewType === "list" && (
            <>
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={
                  isLoadingTableData ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <AssignmentTurnedInOutlined />
                  )
                }
                disabled={isLoadingTableData}
                onClick={async () => {
                  setSelectedTableId(row.original.id);
                  setHighlightedTableId(row.original.id);
                  setIsLoadingTableData(true);
                  try {
                    await dispatch(
                      getTable({ tableId: row.original.id, datasetId }),
                    ).unwrap();
                  } catch {
                    // open dialog anyway on error
                  }
                  setIsLoadingTableData(false);
                  dispatch(updateUI({ openComplianceStatusDialog: true }));
                }}
              >
                Compliance
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={
                  isLoadingTableData ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <BubbleChartRounded />
                  )
                }
                disabled={isLoadingTableData}
                onClick={async () => {
                  setSelectedTableId(row.original.id);
                  setIsLoadingTableData(true);
                  try {
                    await dispatch(
                      getTable({ tableId: row.original.id, datasetId }),
                    ).unwrap();
                  } catch {
                    // open dialog anyway on error
                  }
                  setIsLoadingTableData(false);
                  dispatch(updateUI({ openGraphDialog: true }));
                }}
              >
                Schema
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={
                  isLoadingDeps ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <AccountTreeRounded />
                  )
                }
                disabled={isLoadingDeps}
                onClick={async () => {
                  setHighlightedTableId(row.original.id);
                  setIsLoadingDeps(true);
                  try {
                    await dispatch(
                      getTable({ tableId: row.original.id, datasetId }),
                    ).unwrap();
                    await dispatch(
                      getDependencies({ tableId: row.original.id, datasetId }),
                    ).unwrap();
                  } catch {
                    // open panel anyway on error
                  }
                  setIsLoadingDeps(false);
                  setIsDependenciesPanelOpen(true);
                }}
              >
                Pipeline
              </Button>
              {isDatasetOwner && (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setAclTableId(row.original.id)}
                >
                  Access
                </Button>
              )}
            </>
          )}
        </Stack>
      );
    },
    [datasetId, viewType, dispatch, getTablePermission, isDatasetOwner],
  );

  const customColumns = useMemo(() => {
    return columns.map((col: any) => {
      if (col.accessorKey === "name" || col.id === "name") {
        return {
          ...col,
          cell: ({ row }: any) => {
            const tableItem = row.original;
            const { enqueueSnackbar } = useSnackbar();
            const [isEditing, setIsEditing] = useState(false);
            const [tableName, setTableName] = useState(tableItem.name);
            const [contextMenu, setContextMenu] = useState<{
              mouseX: number;
              mouseY: number;
            } | null>(null);

            useEffect(() => {
              setTableName(tableItem.name);
            }, [tableItem.name]);

            const getUniqueTableName = (name: string) => {
              const baseName = name.trim() === "" ? "Unnamed table" : name.trim();
              const existingNames = new Set(
                rows
                  .filter((t: any) => String(t.id) !== String(tableItem.id))
                  .map((t: any) => t.name)
              );

              if (!existingNames.has(baseName)) {
                return { uniqueName: baseName, wasRenamed: false };
              }

              let counter = 1;
              let newName = `${baseName}_${counter}`;
              while (existingNames.has(newName)) {
                counter++;
                newName = `${baseName}_${counter}`;
              }

              return { uniqueName: newName, wasRenamed: true };
            };

            const handleContextMenu = (e: React.MouseEvent) => {
              if (!isDatasetOwner) return;
              e.preventDefault();
              setContextMenu({ mouseX: e.clientX + 2, mouseY: e.clientY - 6 });
            };

            const handleCloseContextMenu = () => {
              setContextMenu(null);
            };

            const handleStartRename = () => {
              handleCloseContextMenu();
              setIsEditing(true);
            };

            const handleBlur = async (e: any) => {
              const rawValue = e.target.value;
              const { uniqueName, wasRenamed } = getUniqueTableName(rawValue);
              setTableName(uniqueName);
              setIsEditing(false);

              if (uniqueName !== tableItem.name) {
                try {
                  await dispatch(getTable({ tableId: tableItem.id, datasetId })).unwrap();
                  dispatch(updateCurrentTable({ name: uniqueName }));
                  await dispatch(saveTable({ tableId: tableItem.id, datasetId })).unwrap();
                  const response = await datasetAPI.getTablesByDataset({ datasetId });
                  dispatch(
                    getTablesByDataset.fulfilled(
                      { data: response.data, datasetId },
                      "silent-update",
                      { datasetId }
                    )
                  );
                } catch (error) {
                  console.error("Error in renaming existing table:", error);
                  setTableName(tableItem.name);
                }
              }

              if (wasRenamed) {
                enqueueSnackbar("Table name provided already exists in dataset. A numeric suffix has been added.", {
                  variant: "info",
                  autoHideDuration: 3000,
                });
              }
            };

            const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              }
            };

            if (isEditing) {
              return (
                <div style={{ width: "250px", maxWidth: "250px", display: "inline-block", overflow: "hidden" }}>
                  <InlineInput
                    aria-label="Table name"
                    value={tableName}
                    autoFocus
                    onFocus={(e) => e.target.select()}
                    onChange={(e: any) => {
                      setTableName(e.currentTarget.value);
                    }}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    style={{ fontSize: "inherit", fontWeight: "inherit", width: "100%" }}
                    disabled={!isDatasetOwner}
                  />
                </div>
              );
            }

            return (
              <div onContextMenu={handleContextMenu}>
                <MatLink
                  component={Link}
                  to={`/datasets/${datasetId}/tables/${tableItem.id}?view=table`}
                  sx={{ textDecoration: "none" }}
                >
                  {tableName}
                </MatLink>
                {isDatasetOwner && (
                  <Menu
                    open={contextMenu !== null}
                    onClose={handleCloseContextMenu}
                    anchorReference="anchorPosition"
                    anchorPosition={
                      contextMenu !== null
                        ? { top: contextMenu.mouseY, left: contextMenu.mouseX }
                        : undefined
                    }
                  >
                    <MenuItem onClick={handleStartRename}>
                      <ListItemIcon>
                        <EditOutlined fontSize="small" />
                      </ListItemIcon>
                      <ListItemText>Rename</ListItemText>
                    </MenuItem>
                  </Menu>
                )}
              </div>
            );
          },
        };
      }
      return col;
    });
  }, [columns, rows, isDatasetOwner, datasetId, dispatch]);

  return (
    <>
      <ComplianceDialog
        datasetId={datasetId}
        tableId={selectedTableId}
        readonly
      />
      <GraphDialog datasetId={datasetId} tableId={selectedTableId} />
      {aclTableId && (
        <TableAclDialog
          open={!!aclTableId}
          onClose={() => setAclTableId(undefined)}
          datasetId={datasetId}
          tableId={aclTableId}
          onChange={() => dispatch(getTablesByDataset({ datasetId }))}
        />
      )}
      <Box
        sx={{ display: "flex", flex: 1, minHeight: 0, height: "100%", overflow: "hidden" }}
      >
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {loading ? (
            <LinearProgress />
          ) : viewType === "raw" ? (
            <W3CViewer
              externalData={selectedRows.length > 0 ? selectedRows : rows}
            />
          ) : viewType === "list" ? (
            <DeferredTable
              columns={customColumns}
              data={rows}
              Actions={Actions}
              onChangeRowSelected={handleRowSelection}
              rowPropGetter={rowPropGetter}
              rowSelection={rowSelection}
            />
          ) : (
            <Box
              id="table-grid-view"
              sx={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                minHeight: 0,
                minWidth: 0,
                width: "100%",
                overflow: "auto"
              }}
            >
              {!isGridReady ? (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: "400px",
                    gap: 2,
                  }}
                >
                  {rows.map((t) => {
                    if (snapshots[t.id]) return null;
                    return (
                      <GraphSnapshotTaker
                        key={t.id}
                        table={t}
                        onSnapshotReady={(imgUrl) => handleSnapshotReady(t.id, imgUrl)}
                      />
                    );
                  })}
                  <CircularProgress size={40} />
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontWeight: 500 }}
                  >
                    Fetching graph previews...
                  </Typography>
                </Box>
              ) : (
                <>
                  <Box
                    id="table-grid"
                    display="grid"
                    gridTemplateColumns="repeat(auto-fill, minmax(320px, 1fr))"
                    gridAutoRows="max-content"
                    gap="20px"
                    padding="24px"
                    sx={{
                      flex: 1,
                      minHeight: 0,
                      minWidth: 0,
                      overflowX: "hidden",
                      overflowY: "auto",
                      alignContent: "start",
                    }}
                  >
                    {table.getRowModel().rows.map((row) => (
                      <TableGridView
                        key={row.original.id}
                        table={row.original}
                        datasetId={datasetId}
                        graphSnapshot={snapshots[row.original.id]}
                        action={Actions({
                          mediaMatch: false,
                          row,
                          targetView: "graph",
                        })}
                      />
                    ))}
                  </Box>
                  <div id="grid-footer" style={{ flexShrink: 0 }}>
                    <Footer
                      pageIndex={table.getState().pagination.pageIndex}
                      pageCount={table.getPageCount()}
                      gotoPage={table.setPageIndex}
                      nextPage={table.nextPage}
                      previousPage={table.previousPage}
                  />
                  </div>
                </>
              )}
            </Box>
          )}
        </Box>
        <DependenciesPanel
          open={isDependenciesPanelOpen}
          onClose={() => setIsDependenciesPanelOpen(false)}
          readonly
        />
      </Box>
    </>
  );
};

export default Tables;
