import { FC, useState, useEffect, useCallback } from "react";
import { useAppSelector } from "@hooks/store";
import {
  Box,
  Button,
  TextField,
  Typography,
  Stack,
  Divider,
  Paper,
  Switch,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { selectCurrentTable } from "@store/slices/table/table.selectors";
import tableAPI from "@services/api/table";
import { useParams } from "react-router-dom";

interface EvaluatorContentProps {
  tableId?: string;
  datasetId?: string;
  /** True while this content is visible; the State of the World is reloaded
   *  every time it becomes visible again (panel reopened, tab re-selected). */
  active?: boolean;
}

const EvaluatorContent: FC<EvaluatorContentProps> = ({
  tableId: propTableId,
  datasetId: propDatasetId,
  active = true,
}) => {
  const { datasetId: paramDatasetId, tableId: paramTableId } = useParams<{
    datasetId: string;
    tableId: string;
  }>();

  const datasetId = propDatasetId || paramDatasetId;
  const tableId = propTableId || paramTableId;
  const tableInstance = useAppSelector(selectCurrentTable);
  const [policyText, setPolicyText] = useState<string>("");
  const [sotwCsvText, setSotwCsvText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isRawView, setIsRawView] = useState<boolean>(false);
  const [evaluationResult, setEvaluationResult] = useState<any>(null);

  // Minimal RFC 4180 parser: asset IRIs can contain commas (column names),
  // in which case the cell is quoted and may hold escaped quotes ("").
  const parseCsv = (csvString: string) => {
    if (!csvString.trim()) return { headers: [], rows: [] as string[][] };
    const records: string[][] = [];
    let row: string[] = [];
    let cell = "";
    let inQuotes = false;
    const text = csvString.trim();
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"' && text[i + 1] === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cell);
        cell = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell);
        records.push(row);
        row = [];
        cell = "";
      } else {
        cell += ch;
      }
    }
    row.push(cell);
    records.push(row);
    const [headers, ...rows] = records;
    return { headers: headers.map((h) => h.trim()), rows };
  };

  // "…/odrl/2/Asset http://…/dcat#spatialResolution" -> "Asset · spatialResolution"
  const shortName = (iri: string) =>
    iri.split("/").pop()?.split("#").pop() || iri;
  const headerLabel = (header: string) =>
    header
      .split(" ")
      .map(shortName)
      .join(" · ");

  const { headers: csvHeaders, rows: csvRows } = parseCsv(sotwCsvText);

  useEffect(() => {
    if (tableInstance?.odrlPolicies && Object.keys(tableInstance.odrlPolicies).length > 0) {
      setPolicyText(JSON.stringify(tableInstance.odrlPolicies, null, 2));
    } else {
      setPolicyText("");
    }
  }, [tableInstance?.odrlPolicies]);

  const fetchSotwCsv = useCallback(async () => {
    if (!datasetId || !tableId) return;
    setRefreshing(true);
    try {
      const response = await tableAPI.exportTable("State of the World (CSV)", {
        datasetId,
        tableId,
      });
      setSotwCsvText(response.data);
    } catch (err) {
      console.error("Failed to load SoTW CSV:", err);
      setSotwCsvText("");
    } finally {
      setRefreshing(false);
    }
  }, [datasetId, tableId]);

  // Load on mount and every time the content becomes visible again.
  useEffect(() => {
    if (active) fetchSotwCsv();
  }, [active, fetchSotwCsv]);

  const handleEvaluatePolicy = async () => {
    if (!policyText.trim() || !sotwCsvText.trim()) return;
    setLoading(true);
    setEvaluationResult(null);

    try {
      const response = await tableAPI.evaluatePolicy(
        { datasetId, tableId },
        { policy: policyText, sotw: sotwCsvText }
      );
      setEvaluationResult(response.data);
    } catch (err) {
      console.error("Evaluation failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const isValid = evaluationResult?.valid;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Typography variant="h6" fontWeight="bold">
        Policy Evaluator on SotW
      </Typography>
      <Typography variant="body2" color="text.secondary">
        The ODRL Policy and the State of the World (CSV) are automatically retrieved from the current table and pipeline.
        You can inspect them below.
      </Typography>

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems="stretch"
      >
        <Paper
          variant="outlined"
          sx={{
            flex: 1,
            p: 2,
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            bgcolor: "#fafafa",
            overflow: "hidden",
          }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight="bold">
              ODRL Policy (JSON-LD)
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Policy Text
            </Typography>
          </Box>
          <TextField
            multiline
            rows={12}
            fullWidth
            value={policyText}
            onChange={(e) => setPolicyText(e.target.value)}
            placeholder="No ODRL policy found for this table..."
            InputProps={{
              sx: {
                fontFamily: "monospace",
                fontSize: "0.75rem",
                bgcolor: "#ffffff",
              },
            }}
          />
        </Paper>

        {/* State of the World (CSV) */}
        <Paper
          variant="outlined"
          sx={{
            flex: 1,
            p: 2,
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            bgcolor: "#fafafa",
            overflow: "hidden",
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="subtitle1" fontWeight="bold">
                State of the World (CSV)
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {isRawView ? "CSV Text (Raw)" : "Structured Table View"}
              </Typography>
            </Box>
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <Tooltip title="Refresh the State of the World">
                <span>
                  <IconButton
                    size="small"
                    aria-label="Refresh State of the World"
                    onClick={fetchSotwCsv}
                    disabled={refreshing}
                  >
                    {refreshing ? (
                      <CircularProgress size={16} />
                    ) : (
                      <RefreshRoundedIcon fontSize="small" />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={isRawView}
                    onChange={(e) => setIsRawView(e.target.checked)}
                  />
                }
                label={<Typography variant="caption">Raw View</Typography>}
              />
            </Stack>
          </Stack>

          {isRawView ? (
            <TextField
              multiline
              rows={12}
              fullWidth
              value={sotwCsvText}
              onChange={(e) => setSotwCsvText(e.target.value)}
              placeholder="No table data available to generate CSV..."
              InputProps={{
                sx: {
                  fontFamily: "monospace",
                  fontSize: "0.75rem",
                  bgcolor: "#ffffff",
                },
              }}
            />
          ) : (
            <TableContainer
              component={Paper}
              variant="outlined"
              sx={{ maxHeight: 300, bgcolor: "#ffffff" }}
            >
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    {csvHeaders.map((header, idx) => (
                      <TableCell
                        key={idx}
                        sx={{
                          fontWeight: "bold",
                          fontSize: "0.7rem",
                          bgcolor: "#f5f5f5",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <span title={header}>{headerLabel(header)}</span>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {csvRows.length > 0 ? (
                    csvRows.map((row, rIdx) => (
                      <TableRow key={rIdx} hover>
                        {row.map((cell, cIdx) => (
                          <TableCell
                            key={cIdx}
                            sx={{
                              fontSize: "0.75rem",
                              fontFamily: "monospace",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {cell}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={csvHeaders.length || 1} align="center">
                        <Typography variant="caption" color="text.secondary">
                          No operations recorded yet.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      </Stack>

      <Button
        variant="outlined"
        color="primary"
        size="medium"
        startIcon={<PlayArrowRoundedIcon />}
        onClick={handleEvaluatePolicy}
        disabled={loading || !policyText.trim() || !sotwCsvText.trim()}
        fullWidth
      >
        {loading ? "Evaluating..." : "Evaluate Policy"}
      </Button>

      {evaluationResult && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <Typography variant="h6" fontWeight="bold">
            Evaluation Result
          </Typography>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              bgcolor: isValid ? "#edf7ed" : "#fdeded",
              border: `1px solid ${isValid ? "#c8e6c9" : "#f5c6cb"}`,
              borderRadius: 1,
            }}
          >
            <Typography
              variant="body2"
              color={isValid ? "#1e4620" : "#5f2120"}
            >
              {isValid
                ? "✅ YES — State of the World is VALID (Compliant with the Policy)"
                : "❌ NO — State of the World is NOT VALID (Non-compliant with the Policy)"}
            </Typography>
          </Paper>

          <Divider sx={{ my: 1 }} />

          {/* Evaluation Summary */}
          <Box>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Evaluation Summary
            </Typography>

            {/* Rows Violating Permissions */}
            <Typography variant="subtitle2" sx={{ mt: 1 }}>
              Rows violating permissions
            </Typography>
            <Paper variant="outlined" sx={{ p: 1.5, bgcolor: "#fafafa", mt: 0.5 }}>
              <pre style={{ margin: 0, fontSize: "0.75rem", fontFamily: "monospace" }}>
                {JSON.stringify(evaluationResult.rows_violating_permissions || [], null, 2)}
              </pre>
            </Paper>

            {/* Rows Violating Prohibitions */}
            <Typography variant="subtitle2" sx={{ mt: 2 }}>
              Rows violating prohibitions
            </Typography>
            <Paper variant="outlined" sx={{ p: 1.5, bgcolor: "#fafafa", mt: 0.5 }}>
              <pre style={{ margin: 0, fontSize: "0.75rem", fontFamily: "monospace" }}>
                {JSON.stringify(evaluationResult.rows_violating_prohibitions || [], null, 2)}
              </pre>
            </Paper>

            {/* JSON Response */}
            <Accordion sx={{ mt: 2 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle2">
                  View Full Evaluation JSON Response
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Paper variant="outlined" sx={{ p: 1.5, bgcolor: "#272822", color: "#f8f8f2" }}>
                  <pre style={{ margin: 0, fontSize: "0.75rem", fontFamily: "monospace", overflowX: "auto" }}>
                    {JSON.stringify(evaluationResult, null, 2)}
                  </pre>
                </Paper>
              </AccordionDetails>
            </Accordion>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default EvaluatorContent;
