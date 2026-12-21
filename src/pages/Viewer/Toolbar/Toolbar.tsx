import {
  Button,
  IconButton,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
} from "@mui/material";
import { InlineInput } from "@components/kit";
import { Link, useHistory, useParams } from "react-router-dom";
import React, {
  ChangeEvent,
  FocusEvent,
  MouseEvent,
  useState,
  useEffect,
} from "react";
import ArrowBackIosRoundedIcon from "@mui/icons-material/ArrowBackIosRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import SystemUpdateAltRoundedIcon from "@mui/icons-material/SystemUpdateAltRounded";
import SettingsIcon from "@mui/icons-material/Settings";
import PlayCircleOutlineRoundedIcon from "@mui/icons-material/PlayCircleOutlineRounded";
import clsx from "clsx";
import { useAppDispatch, useAppSelector } from "@hooks/store";
import {
  selectAutomaticAnnotationStatus,
  selectComplianceDialogStatus,
  selectCurrentTable,
  selectGraphTutorialDialogStatus,
  selectHelpDialogStatus,
  selectIsViewOnly,
  selectLastSaved,
  selectSaveTableStatus,
  selectSettingsDialogStatus,
} from "@store/slices/table/table.selectors";
import { selectCurrentDatasetTables } from "@store/slices/datasets/datasets.selectors";
import TableChartOutlinedIcon from "@mui/icons-material/TableChartOutlined";
import BubbleChartRoundedIcon from "@mui/icons-material/BubbleChartRounded";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import { updateCurrentTable, updateUI } from "@store/slices/table/table.slice";
import {
  automaticAnnotation,
  saveTable,
} from "@store/slices/table/table.thunk";
import { useQuery } from "@hooks/router";
import { selectAppConfig } from "@store/slices/config/config.selectors";
//import ModeEditOutlineOutlinedIcon from '@mui/icons-material/ModeEditOutlineOutlined';
//import EditOffOutlinedIcon from '@mui/icons-material/EditOffOutlined';
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import { AssignmentTurnedInOutlined } from "@mui/icons-material";
import { IconButtonTooltip } from "@components/core";
import UserAvatar from "@components/kit/UserAvatar";
import { selectIsLoggedIn } from "@store/slices/auth/auth.selectors";
import GraphTutorialDialog from "@pages/Viewer/GraphTutorialDialog/GraphTutorialDialog";
import { useSnackbar } from "notistack";
import styles from "./Toolbar.module.scss";
import SaveIndicator from "../TableViewer/SaveIndicator";
import ExportDialog from "../TableViewer/ExportDialog";
import AutoAnnotationDialog from "../TableViewer/AutoAnnotationDialog";
import SettingsDialog from "../SettingsDialog/SettingsDialog";
import HelpDialog from "../HelpDialog/HelpDialog";
//import ComplianceDialog from "../TableViewer/ComplianceDialog";

interface MenuState extends Record<string, boolean> {}

const initialMenuState: MenuState = {
  file: false,
  edit: false,
  view: false,
};

/**
 * Toolbar element.
 */
const Toolbar = () => {
  // keep track of table name
  const [tableName, setTableName] = useState<string>("");
  const [menuState, setMenuState] = useState(initialMenuState);
  const [anchorEl, setAnchorEl] = useState<null | any>(null);

  const history = useHistory();
  const { datasetId, tableId } = useParams<{
    datasetId: string;
    tableId: string;
  }>();
  const datasetTables = useAppSelector(selectCurrentDatasetTables);
  const tables = datasetTables?.collection || [];
  const { loading } = useAppSelector(selectSaveTableStatus);
  const currentTable = useAppSelector(selectCurrentTable);
  const lastSaved = useAppSelector(selectLastSaved);
  const { API } = useAppSelector(selectAppConfig);
  const isViewOnly = useAppSelector(selectIsViewOnly);
  const openComplianceDialog = useAppSelector(selectComplianceDialogStatus);
  const openSettingsDialog = useAppSelector(selectSettingsDialogStatus);
  const openHelpDialog = useAppSelector(selectHelpDialogStatus);
  const openGraphTutorialDialog = useAppSelector(
    selectGraphTutorialDialogStatus,
  );
  const { loading: loadingAutomaticAnnotation } = useAppSelector(
    selectAutomaticAnnotationStatus,
  );
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectIsLoggedIn);
  const { enqueueSnackbar } = useSnackbar();

  const { view } = useQuery();

  const setView = (event: MouseEvent<HTMLElement>, newView: string | null) => {
    history.push(`/datasets/${datasetId}/tables/${tableId}?view=${newView}`);
  };

  useEffect(() => {
    if (currentTable.name) {
      setTableName(currentTable.name);
    }
  }, [currentTable.name]);

  const onChangeTableName = (event: ChangeEvent<HTMLInputElement>) => {
    // keep track of name
    setTableName(event.target.value);
  };

  const getUniqueTableName = (name: string) => {
    const baseName = name.trim() === "" ? "Unnamed table" : name.trim();
    const existingNames = new Set(
      tables
        .filter((t: any) => String(t.id) !== String(tableId))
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

  const onBlurTableName = (event: FocusEvent<HTMLInputElement>) => {
    const rawValue = event.target.value;
    const { uniqueName, wasRenamed } = getUniqueTableName(rawValue);
    setTableName(uniqueName);
    dispatch(updateCurrentTable({ name: uniqueName }));
    if (wasRenamed) {
      enqueueSnackbar("Table name provided already exists in dataset. A numeric suffix has been added.", {
        variant: "info",
        autoHideDuration: 3000,
      });
    }
  };

  const onInputClick = (event: MouseEvent<HTMLInputElement>) => {
    event.currentTarget.select();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.currentTarget.blur();
    }
  };

  const handleMenuOpen = (event: MouseEvent<HTMLButtonElement>, id: string) => {
    setMenuState((state) =>
      Object.keys(state).reduce(
        (acc, key) => ({
          ...acc,
          [key]: key === id,
        }),
        {},
      ),
    );
    setAnchorEl(event.currentTarget);
  };

  const handleMenuEnter = (
    event: MouseEvent<HTMLButtonElement>,
    id: string,
  ) => {
    if (Object.keys(menuState).some((key) => menuState[key])) {
      handleMenuOpen(event, id);
    }
  };

  const handleMenuClose = () => {
    setMenuState(initialMenuState);
    setAnchorEl(null);
  };

  const handleCloseSettings = () => {
    dispatch(updateUI({ settingsDialog: false }));
  };
  const handleCloseHelp = () => {
    dispatch(updateUI({ openHelpDialog: false }));
  };
  const handleCloseGraphTutorial = () => {
    dispatch(updateUI({ openGraphTutorialDialog: false }));
  };

  const handleSave = () => {
    dispatch(
      saveTable({
        datasetId,
        tableId,
      }),
    );
  };

  const handleAutomaticAnnotation = () => {
    dispatch(automaticAnnotation({ datasetId, tableId }));
  };

  return (
    <>
      <div className={styles.Container}>
        <IconButton
          component={Link}
          to={`/datasets/${datasetId}/tables`}
          size="large"
        >
          <ArrowBackIosRoundedIcon />
        </IconButton>
        <div className={styles.ColumnMenu}>
          <div className={clsx(styles.RowMenu)}>
            <InlineInput
              aria-label="Table name"
              onClick={onInputClick}
              onBlur={onBlurTableName}
              onChange={onChangeTableName}
              onKeyDown={handleKeyDown}
              value={tableName}
              className={clsx({
                [styles.DefaultName]: tableName === "Unnamed table",
              })}
              disabled={!API.ENDPOINTS.SAVE || !!isViewOnly}
            />
            {API.ENDPOINTS.SAVE && !isViewOnly && (
              <SaveIndicator
                value={currentTable.lastModifiedDate}
                lastSaved={lastSaved}
                loading={!!loading}
                className={styles.SaveIcon}
              />
            )}
          </div>
        </div>
        <Stack
          direction="row"
          gap="20px"
          alignItems="center"
          className={styles.TopButtons}
        >
          <ToggleButtonGroup
            size="small"
            value={view}
            exclusive
            onChange={setView}
            aria-label="text alignment"
          >
            <ToggleButton value="table" aria-label="left aligned">
              <Tooltip title="Table view">
                <TableChartOutlinedIcon fontSize="small" />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="raw" aria-label="centered">
              <Tooltip title="Raw view">
                <CodeRoundedIcon fontSize="small" />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="graph" aria-label="right aligned">
              <Tooltip title="Graph view">
                <BubbleChartRoundedIcon fontSize="small" />
              </Tooltip>
            </ToggleButton>
          </ToggleButtonGroup>

          <>
            <Button
              onClick={() =>
                !isViewOnly &&
                dispatch(updateUI({ openComplianceStatusDialog: !openComplianceDialog }))
              }
              variant="contained"
              color="primary"
              size="medium"
              disabled={isViewOnly}
              startIcon={<AssignmentTurnedInOutlined />}
            >
              Compliance
            </Button>
            {/* <ComplianceDialog /> */}
          </>

          <>
            <Button
              onClick={() =>
                !isViewOnly &&
                dispatch(updateUI({ openAutoAnnotationDialog: true }))
              }
              variant="contained"
              size="medium"
              disabled={
                isViewOnly ||
                loadingAutomaticAnnotation ||
                (currentTable &&
                  (currentTable.mantisStatus === "PENDING" ||
                    currentTable.schemaStatus === "PENDING"))
              }
              startIcon={<PlayCircleOutlineRoundedIcon />}
            >
              Automatic annotation
            </Button>
            <AutoAnnotationDialog />
          </>
          {API.ENDPOINTS.EXPORT && API.ENDPOINTS.EXPORT.length > 0 && (
            <>
              <Button
                onClick={() => dispatch(updateUI({ openExportDialog: true }))}
                variant="contained"
                size="medium"
                startIcon={<SystemUpdateAltRoundedIcon />}
              >
                Export
              </Button>

              <ExportDialog />
            </>
          )}
          {API.ENDPOINTS.SAVE && !isViewOnly && (
            <Button
              onClick={handleSave}
              variant="contained"
              color="primary"
              size="medium"
              disabled={
                currentTable.lastModifiedDate
                  ? new Date(lastSaved) >=
                    new Date(currentTable.lastModifiedDate)
                  : true
              }
              startIcon={<SaveRoundedIcon />}
            >
              Save
            </Button>
          )}
          <IconButtonTooltip
            aria-label="settings"
            tooltipText="Settings"
            Icon={SettingsIcon}
            onClick={() => dispatch(updateUI({ settingsDialog: true }))}
          />
          <IconButtonTooltip
            aria-label="help-dialog"
            tooltipText="Help"
            onClick={() => dispatch(updateUI({ openHelpDialog: true }))}
            Icon={HelpOutlineRoundedIcon}
          />
          {auth.loggedIn && auth.user && (
            <UserAvatar>
              {auth.user.username.slice(0, 2).toUpperCase()}
            </UserAvatar>
          )}
        </Stack>
      </div>
      <SettingsDialog open={openSettingsDialog} onClose={handleCloseSettings} />
      <HelpDialog open={openHelpDialog} onClose={handleCloseHelp} />
      <GraphTutorialDialog
        open={openGraphTutorialDialog}
        onClose={handleCloseGraphTutorial}
      />
    </>
  );
};

export default Toolbar;
