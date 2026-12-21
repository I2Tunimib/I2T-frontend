import { useMemo, useCallback, MouseEvent, useState, useEffect } from "react";
import {
  updateCellLabel,
  updateCellSelection,
  updateColumnCellsSelection,
  updateColumnSelection,
  updateRowSelection,
  updateUI,
  updateColumnVisibility,
} from "@store/slices/table/table.slice";
import { useAppDispatch, useAppSelector } from "@hooks/store";
import { HotKeys } from "react-hotkeys";
import {
  selectDataTableFormat,
  selectSelectedColumnIds,
  selectSelectedRowIds,
  selectSelectedCellIds,
  selectIsDenseView,
  selectSearchStatus,
  selectGetTableStatus,
  selectIsUnsaved,
  selectIsHeaderExpanded,
  selectExpandedCellsIds,
  selectExpandedColumnsIds,
  selectEditableCellsIds,
  selectSelectedColumnCellsIds,
  selectCurrentTable,
  selectSettings,
  selectIsViewOnly,
  selectComplianceDialogStatus,
} from "@store/slices/table/table.selectors";
import { useHistory, useParams } from "react-router-dom";
import {
  saveTable,
  undoWithSync,
  redoWithSync,
} from "@store/slices/table/table.thunk";
import { ID } from "@store/interfaces/store";
import { RouteLeaveGuard } from "@components/kit";
import clsx from "clsx";
import { Alert, Button, Stack } from "@mui/material";
import datasetAPI from "@services/api/datasets";
import { selectIsLoggedIn } from "@store/slices/auth/auth.selectors";
import { Table } from "../Table";
// import Toolbar from '../../Viewer/Toolbar';
import styles from "./TableViewer.module.scss";
import { TableCell } from "../Table/interfaces/table";
import {
  ContextMenuCell,
  ContextMenuColumn,
  ContextMenuRow,
} from "../Menus/ContextMenus";
import SubToolbar from "../SubToolbar";
import DependenciesPanel from "../DependenciesPanel";
import CompliancePolicyPanel from "../CompliancePolicyPanel";
//import { selectDatasets } from "@store/slices/datasets/datasets.selectors";

interface MenuState {
  status: Record<string, boolean>;
  data: any | undefined;
}

const initialMenuState: MenuState = {
  status: {
    cell: false,
    row: false,
    column: false,
  },
  data: {},
};

const keyMap = {
  SAVE: "ctrl+s",
  UNDO: "ctrl+z",
  REDO: "ctrl+shift+z",
};

const TableViewer = () => {
  const dispatch = useAppDispatch();
  const [menuState, setMenuState] = useState(initialMenuState);
  const [anchorEl, setAnchorEl] = useState<null | any>(null);
  const history = useHistory();
  const { datasetId, tableId } = useParams<{
    datasetId: string;
    tableId: string;
  }>();
  const currentTable = useAppSelector(selectCurrentTable);
  const { columns, rows } = useAppSelector(selectDataTableFormat);
  const { loading } = useAppSelector(selectGetTableStatus);
  const unsavedChanges = useAppSelector(selectIsUnsaved);
  const searchFilter = useAppSelector(selectSearchStatus);
  const selectedColumns = useAppSelector(selectSelectedColumnIds);
  const selectedColumnCells = useAppSelector(selectSelectedColumnCellsIds);
  const selectedRows = useAppSelector(selectSelectedRowIds);
  const selectedCells = useAppSelector(selectSelectedCellIds);
  const expandedCellsIds = useAppSelector(selectExpandedCellsIds);
  const expandedColumnsIds = useAppSelector(selectExpandedColumnsIds);
  const editableCellsIds = useAppSelector(selectEditableCellsIds);
  const isDenseView = useAppSelector(selectIsDenseView);
  const isHeaderExpanded = useAppSelector(selectIsHeaderExpanded);
  const settings = useAppSelector(selectSettings);
  const isViewOnly = useAppSelector(selectIsViewOnly);
  const openComplianceDialog = useAppSelector(selectComplianceDialogStatus);
  // View-only is also forced on while an automatic annotation is running
  // (the service is about to write results into the table, so edits are
  // blocked the same way as a real lock) — but that's not actually "another
  // user editing", so the lock-conflict banner below should stay hidden for
  // that specific case.
  const isAutoAnnotationPending =
    currentTable.mantisStatus === "PENDING" ||
    currentTable.schemaStatus === "PENDING";
  const columnVisibilityRedux = useAppSelector(
    (state) => state.table.ui.columnVisibility,
  );

  const auth = useAppSelector(selectIsLoggedIn);
  const currentUserId = auth?.user?.id;

  // Check if current user is dataset owner
  const datasets = useAppSelector((state) => state.datasets);
  const currentDataset = datasets?.entities?.byId?.[datasetId];
  const isDatasetOwner =
    currentUserId !== undefined &&
    currentDataset !== undefined &&
    String(currentUserId) === String(currentDataset.userId);

  const [isPanelOpen, setIsPanelOpen] = useState(false);

  useEffect(() => {
    if (openComplianceDialog) {
      setIsPanelOpen(false);
    }
  }, [openComplianceDialog]);

  const togglePanel = useCallback(() => {
    setIsPanelOpen((prev) => {
      const next = !prev;
      if (next) {
        dispatch(updateUI({ openComplianceStatusDialog: false }));
      }
      return next;
    });
  }, [dispatch]);

  useEffect(() => {
    console.log(
      "[debug useeffect tableviewer DEP:currentTable mantisStatus]",
      currentTable.mantisStatus !== undefined,
    );
    console.log(
      "[debug useeffect tableviewer DEP:currentTable schemaStatus]",
      currentTable.schemaStatus !== undefined,
    );

    if (
      (currentTable.mantisStatus !== undefined &&
        currentTable.mantisStatus === "PENDING") ||
      (currentTable.mantisStatus !== undefined &&
        currentTable.schemaStatus === "PENDING")
    ) {
      console.log(
        "dispatched readonly from tableviewer useEffect[currentTable]",
      );
      dispatch(
        updateUI({
          settings: {
            ...settings,
            isViewOnly: true,
          },
        }),
      );
    }
  }, [currentTable]);

  /**
   * Keyboard shortcut handlers
   */
  const saveWork = useCallback((event: KeyboardEvent | undefined) => {
    if (event) {
      event.preventDefault();
      if (unsavedChanges) {
        dispatch(
          saveTable({
            datasetId,
            tableId,
          }),
        )
          .unwrap()
          .then((res) => {
            history.push(res.id);
          });
      }
    }
    // Saving
  }, []);
  const undoOperation = useCallback(() => {
    dispatch(undoWithSync(undefined));
  }, []);
  const redoOperation = useCallback(() => {
    dispatch(redoWithSync());
  }, []);

  const keyHandlers = {
    SAVE: saveWork,
    UNDO: undoOperation,
    REDO: redoOperation,
  };

  /**
   * Handle selection of a cell.
   */
  const handleSelectedCellChange = useCallback((event: MouseEvent, id: ID) => {
    if (event.ctrlKey || event.metaKey) {
      dispatch(updateCellSelection({ id, multi: true }));
    } else {
      dispatch(updateCellSelection({ id }));
    }
  }, []);

  const handleSelectedRowChange = useCallback((event: MouseEvent, id: ID) => {
    if (event.ctrlKey || event.metaKey) {
      dispatch(updateRowSelection({ id, multi: true }));
    } else {
      dispatch(updateRowSelection({ id }));
    }
  }, []);

  /**
   * Handle selection of a column.
   */
  const handleSelectedColumnChange = useCallback(
    (event: MouseEvent, id: ID) => {
      if (id !== "index") {
        if (event.type !== "contextmenu") {
          if (event.ctrlKey || event.metaKey) {
            dispatch(updateColumnSelection({ id, multi: true }));
          } else {
            dispatch(updateColumnSelection({ id }));
          }
        }
      }
    },
    [],
  );

  const handleSelectedColumnCellChange = useCallback(
    (event: MouseEvent, id: ID) => {
      if (id !== "index") {
        if (event.ctrlKey || event.metaKey) {
          dispatch(updateColumnCellsSelection({ id, multi: true }));
        } else {
          dispatch(updateColumnCellsSelection({ id }));
        }
      }
    },
    [],
  );

  /**
   * Handle update of cell values.
   */
  const updateTableData = useCallback((cellId: ID, value: string) => {
    dispatch(updateCellLabel({ cellId, value }));
  }, []);

  /**
   * Generate getBoundingClientRect function.
   */
  const generateGetBoundingClientRect = useCallback((x: number, y: number) => {
    return () => ({
      width: 0,
      height: 0,
      top: y,
      right: x,
      bottom: y,
      left: x,
    });
  }, []);

  /**
   * Handle cell / column right click.
   */
  const handleCellRightClick = useCallback(
    (
      e: MouseEvent<HTMLElement>,
      type: "cell" | "column" | "row" | null,
      id: string,
    ) => {
      e.preventDefault();
      if (id !== "index") {
        if (type === "cell") {
          dispatch(updateCellSelection({ id }));
        } else if (type === "row") {
          dispatch(updateRowSelection({ id }));
        } else {
          if (!selectedColumns[id]) {
            dispatch(updateColumnSelection({ id }));
          }
        }

        const status = Object.keys(menuState.status).reduce(
          (acc, key) => ({
            ...acc,
            [key]: key === type,
          }),
          {},
        );
        const data = { id };
        setMenuState({ status, data });

        // create a virtual anchor element for the menu
        const { clientX, clientY } = e;
        const virtualElement = {
          // clientWidth: clientX,
          // clientHeight: clientY,
          getBoundingClientRect: generateGetBoundingClientRect(
            clientX,
            clientY,
          ),
        };
        setAnchorEl(virtualElement);
      }
    },
    [selectedColumns, dispatch],
  );

  /**
   * Close contextual menu.
   */
  const handleMenuClose = useCallback(() => {
    setMenuState(initialMenuState);
  }, []);

  /**
   * Properties to pass to each header.
   */
  const getHeaderProps = useCallback(
    (header: any) => {
      return {
        id: header.id,
        selected:
          !!selectedColumns[header.id] || !!selectedColumnCells[header.id],
        expanded: !!expandedColumnsIds[header.id],
        settings,
        data: header.column.columnDef,
        handleCellRightClick,
        handleSelectedColumnChange,
        handleSelectedColumnCellChange,
      };
    },
    [settings, selectedColumns, selectedColumnCells, expandedColumnsIds],
  );

  /**
   * Properties to pass to each cell.
   */
  const getCellProps = useCallback(
    ({ column, row, value, ...props }: TableCell) => {
      const cellId = `${row.id}$${column.id}`;
      const selected = !!selectedCells[cellId] || !!selectedRows[row.id];
      const expanded = !!expandedColumnsIds[cellId.split("$")[1]];
      const editable = !!editableCellsIds[cellId];
      return {
        column,
        row,
        value,
        selected,
        expanded,
        editable,
        settings,
        handleSelectedRowChange,
        handleSelectedCellChange,
        handleCellRightClick,
        updateTableData,
      };
    },
    [
      settings,
      selectedCells,
      selectedRows,
      expandedColumnsIds,
      editableCellsIds,
    ],
  );

  const getGlobalProps = useCallback(
    () => ({
      dense: isDenseView,
    }),
    [isDenseView],
  );

  const columnsTable = useMemo(() => columns, [columns]);
  const rowsTable = useMemo(() => rows, [rows]);
  const searchFilterTable = useMemo(() => searchFilter, [searchFilter]);
  const [columnVisibility, setColumnVisibility] = useState<
    Record<string, boolean>
  >({});
  const [columnSizing, setColumnSizing] = useState<Record<string, number>>({});
  const [columnPinning, setColumnPinning] = useState<{ left: string[] }>({
    left: ["index"],
  });
  const [columnOrder, setColumnOrder] = useState<string[]>(
    columnsTable.map((col) => col.id),
  );

  useEffect(() => {
    const visibility: Record<string, boolean> = {};
    columns.forEach((col) => {
      visibility[col.id] = columnVisibilityRedux[col.id] ?? true;
    });
    setColumnVisibility(visibility);
  }, [columns, columnVisibilityRedux]);

  const handleColumnVisibilityChange = useCallback(
    (newVisibility: Record<string, boolean>) => {
      setColumnVisibility(newVisibility);
      Object.entries(newVisibility).forEach(([id, isVisible]) => {
        dispatch(updateColumnVisibility({ id, isVisible }));
      });
    },
    [dispatch],
  );

  useEffect(
    () => setColumnOrder(columnsTable.map((col) => col.id)),
    [columnsTable],
  );

  return (
    <HotKeys
      className={styles.HotKeysContainer}
      keyMap={keyMap}
      handlers={keyHandlers}
    >
      <SubToolbar
        columns={columnsTable}
        columnVisibility={columnVisibility}
        setColumnVisibility={handleColumnVisibilityChange}
        columnSizing={columnSizing}
        setColumnSizing={setColumnSizing}
        onTogglePanel={togglePanel}
        isPanelOpen={isPanelOpen}
      />
      {isViewOnly && !isAutoAnnotationPending && (
        <Alert severity="warning" sx={{ mb: 0, borderRadius: 0 }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <span>
              This table is being edited by another user. You are viewing in
              read-only mode.
            </span>
            {isDatasetOwner && (
              <Button
                size="small"
                variant="outlined"
                onClick={async () => {
                  try {
                    await datasetAPI.forceReleaseTableLock(tableId);
                    // Try to acquire lock again
                    const lockResponse =
                      await datasetAPI.acquireTableLock(tableId);
                    if (lockResponse.data?.acquired === true) {
                      dispatch(updateUI({ settings: { isViewOnly: false } }));
                    }
                  } catch (error) {
                    console.error("Failed to force release lock:", error);
                  }
                }}
                sx={{ ml: 2, whiteSpace: "nowrap" }}
              >
                Force Unlock
              </Button>
            )}
          </Stack>
        </Alert>
      )}
      <div style={{
        display: "flex",
        flex: 1,
        minHeight: 0,
        width: "100%",
        overflow: "hidden"
      }}>
        <div
          id="main-table-container"
          className={clsx(styles.TableContainer, {
            [styles.HeaderExpanded]: isHeaderExpanded,
          })}
        >
          <Table
            data={rowsTable}
            columns={columnsTable}
            tableSettings={settings}
            searchFilter={searchFilterTable}
            columnVisibility={columnVisibility}
            setColumnVisibility={handleColumnVisibilityChange}
            columnSizing={columnSizing}
            setColumnSizing={setColumnSizing}
            columnPinning={columnPinning}
            setColumnPinning={setColumnPinning}
            columnOrder={columnOrder}
            setColumnOrder={setColumnOrder}
            headerExpanded={isHeaderExpanded}
            getGlobalProps={getGlobalProps}
            dense={isDenseView}
            // getFirstHeaderProps={getFirstHeaderProps}
            getHeaderProps={(col) => ({
              ...getHeaderProps(col),
              handleCellRightClick,
              handleSelectedColumnChange,
              handleSelectedColumnCellChange,
            })}
            getCellProps={getCellProps}
          />
          <ContextMenuCell
            open={menuState.status.cell}
            anchorElement={anchorEl}
            handleClose={handleMenuClose}
            data={menuState.data}
          />
          <ContextMenuColumn
            open={menuState.status.column}
            anchorElement={anchorEl}
            handleClose={handleMenuClose}
            data={menuState.data}
            columns={columnsTable}
            columnVisibility={columnVisibility}
            setColumnVisibility={handleColumnVisibilityChange}
            columnPinning={columnPinning}
            setColumnPinning={setColumnPinning}
          />
          <ContextMenuRow
            open={menuState.status.row}
            anchorElement={anchorEl}
            handleClose={handleMenuClose}
          />
        </div>
        <CompliancePolicyPanel
          tableId={tableId}
          datasetId={datasetId}
          readonly={isViewOnly}
        />
        <DependenciesPanel
          open={isPanelOpen}
          onClose={() => setIsPanelOpen(false)}
        />
      </div>
      <RouteLeaveGuard
        when={unsavedChanges}
        navigate={(path) => history.push(path)}
        shouldBlockNavigation={({ pathname }) => {
          const { pathname: prevPathname } = history.location;
          if (pathname !== prevPathname) {
            if (unsavedChanges) {
              return true;
            }
          }
          return false;
        }}
      />
      {/* <Tutorial positions={tutorialBBoxes} activePosition="prova" /> */}
    </HotKeys>
  );
};

export default TableViewer;
