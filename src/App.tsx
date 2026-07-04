import React, { useState, useMemo } from "react";
import { 
  Database, 
  Network, 
  FileJson, 
  FileText, 
  Award, 
  BookOpen, 
  Check, 
  Copy, 
  Plus, 
  RotateCcw, 
  Download, 
  ArrowRight, 
  ShieldCheck, 
  TrendingUp, 
  Terminal, 
  User, 
  Info,
  Layers,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  mockRawSensors, 
  mockFinancials, 
  initialCatalog, 
  lineageNodes, 
  lineageEdges, 
  resumeMarkdown, 
  pythonScriptText,
  RawSensorReading,
  RawFinancialRecord,
  CatalogDataset
} from "./data/mockData";

export default function App() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<"playground" | "catalog" | "lineage" | "python" | "resume">("playground");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("raw_sensors");
  
  // Data State for simulation
  const [sensorData, setSensorData] = useState<RawSensorReading[]>(mockRawSensors);
  const [financialData, setFinancialData] = useState<RawFinancialRecord[]>(mockFinancials);

  // New Sensor Record Form State
  const [newAssetId, setNewAssetId] = useState<string>("WTG-001");
  const [newWindSpeed, setNewWindSpeed] = useState<number>(12.0);
  const [newPowerOutput, setNewPowerOutput] = useState<number>(1800.0);
  const [newStatus, setNewStatus] = useState<"Active" | "Maintenance" | "Anomaly">("Active");

  // Notification / Copy feedback state
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Utility to handle copying text to clipboard
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopyFeedback(label);
    setTimeout(() => setCopyFeedback(null), 2500);
  };

  // Utility to trigger JSON catalog download
  const handleDownloadJSON = (jsonData: string, filename: string) => {
    const blob = new Blob([jsonData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Reset simulated data to defaults
  const handleResetData = () => {
    setSensorData(mockRawSensors);
    setFinancialData(mockFinancials);
  };

  // Add a new sensor reading to simulate stream ingestion
  const handleAddSensorRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: RawSensorReading = {
      AssetID: newAssetId,
      Timestamp: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), // Standard clean ISO timestamp
      WindSpeed: Number(newWindSpeed),
      PowerOutput: Number(newPowerOutput),
      TurbineStatus: newStatus
    };
    setSensorData([newRecord, ...sensorData]);
  };

  // --- REACTIVE CALCULATIONS simulating the automated Python pipeline catalog & transformations ---

  // Live Compiled Data Catalog based on our state inputs
  const liveCatalog = useMemo<CatalogDataset[]>(() => {
    // Generate fresh catalog with computed stats to show automated profiling capability
    const scadaFields = initialCatalog[0].fields.map(field => {
      // Perform dynamic profiling metrics just like the Python script does
      let sampleVal: any = "";
      if (sensorData.length > 0) {
        const matchingRecords = sensorData.filter(r => r.hasOwnProperty(field.fieldName));
        if (matchingRecords.length > 0) {
          sampleVal = (matchingRecords[0] as any)[field.fieldName];
        }
      }
      return { ...field, exampleValue: sampleVal };
    });

    const financeFields = initialCatalog[1].fields.map(field => {
      let sampleVal: any = "";
      if (financialData.length > 0) {
        const matchingRecords = financialData.filter(r => r.hasOwnProperty(field.fieldName));
        if (matchingRecords.length > 0) {
          sampleVal = (matchingRecords[0] as any)[field.fieldName];
        }
      }
      // Mask PII if field classification is PII for compliance demonstration
      if (field.classification === "PII") {
        sampleVal = "[REDACTED_FOR_COMPLIANCE]";
      }
      return { ...field, exampleValue: sampleVal };
    });

    return [
      {
        ...initialCatalog[0],
        description: `Streaming operational database containing ${sensorData.length} indexed telemetry records.`,
        fields: scadaFields
      },
      {
        ...initialCatalog[1],
        description: `Corporate financial records containing ${financialData.length} mapped assets.`,
        fields: financeFields
      }
    ];
  }, [sensorData, financialData]);

  // JSON representation of the compiled catalog
  const catalogJSONString = useMemo(() => {
    const catalogWrapper = {
      catalog_metadata: {
        version: "1.0.0",
        governance_framework: "FAIR Data Guidelines & COBIT Core",
        last_automated_profile_utc: new Date().toISOString(),
        active_pipeline_status: "HEALTHY",
        profiled_datasets_count: liveCatalog.length,
        total_fields_mapped: liveCatalog.reduce((sum, ds) => sum + ds.fields.length, 0),
        scada_telemetry_records: sensorData.length,
        financial_ledger_records: financialData.length
      },
      datasets: liveCatalog.reduce((acc, ds) => {
        acc[ds.datasetName] = {
          dataset_name: ds.datasetName,
          business_description: ds.description,
          assigned_owner: ds.owner,
          classification_category: ds.classification,
          physical_uri: ds.location,
          fields: ds.fields.map(f => ({
            column_name: f.fieldName,
            logical_type: f.dataType,
            business_description: f.businessDescription,
            stewardship_owner: f.owner,
            security_classification: f.classification,
            fair_principle_alignment: f.fairPrincipleAlign,
            live_profile_sample_value: f.exampleValue
          }))
        };
        return acc;
      }, {} as Record<string, any>)
    };
    return JSON.stringify(catalogWrapper, null, 2);
  }, [liveCatalog, sensorData.length, financialData.length]);

  // Live Transform Engine calculating final KPIs (mimicking the Python Lineage logic)
  const processedLineageOutput = useMemo(() => {
    // Stage 1: Clean & Filter SCADA Anomalies (WindSpeed < 0 or negative values)
    const filteredSensors = sensorData.filter(item => item.WindSpeed >= 0);
    const anomaliesRemoved = sensorData.length - filteredSensors.length;

    // Stage 2: Redact PII financials
    const maskedFinancials = financialData.map(item => {
      const { BudgetOwner, ...rest } = item;
      return rest; // BudgetOwner is omitted
    });

    // Stage 3: INNER JOIN on AssetID
    const joinedRows: any[] = [];
    filteredSensors.forEach(sens => {
      const fin = maskedFinancials.find(f => f.AssetID === sens.AssetID);
      if (fin) {
        joinedRows.push({
          ...sens,
          ...fin
        });
      }
    });

    // Stage 4: Aggregate and calculate KPIs
    const assetGroups: Record<string, {
      AssetID: string;
      Operator: string;
      MaintenanceCost: number;
      TotalWindSpeed: number;
      TotalPower: number;
      Count: number;
    }> = {};

    joinedRows.forEach(row => {
      if (!assetGroups[row.AssetID]) {
        assetGroups[row.AssetID] = {
          AssetID: row.AssetID,
          Operator: row.Operator || "Unknown Operator",
          MaintenanceCost: row.MaintenanceCost || 0,
          TotalWindSpeed: 0,
          TotalPower: 0,
          Count: 0
        };
      }
      assetGroups[row.AssetID].TotalWindSpeed += row.WindSpeed;
      assetGroups[row.AssetID].TotalPower += row.PowerOutput;
      assetGroups[row.AssetID].Count += 1;
    });

    const standardTariff = 0.12; // 0.12 EUR per generated kW
    const dashboardDataset = Object.values(assetGroups).map(group => {
      const avgWind = group.TotalWindSpeed / group.Count;
      const totPower = group.TotalPower;
      const powerEfficiency = group.TotalWindSpeed > 0 ? (totPower / group.TotalWindSpeed) : 0;
      const estimatedValue = totPower * standardTariff;
      const roiRatio = group.MaintenanceCost > 0 ? (estimatedValue / group.MaintenanceCost) : 0;

      return {
        AssetID: group.AssetID,
        Operator: group.Operator,
        AvgWindSpeed: Number(avgWind.toFixed(2)),
        TotalPowerOutput: Number(totPower.toFixed(2)),
        MaintenanceCost: group.MaintenanceCost,
        PowerEfficiencyRatio: Number(powerEfficiency.toFixed(2)),
        EstimatedROI_Ratio: Number(roiRatio.toFixed(3))
      };
    });

    return {
      dashboardDataset,
      metrics: {
        rawSensorCount: sensorData.length,
        rawFinancialCount: financialData.length,
        anomaliesFiltered: anomaliesRemoved,
        joinedRecordCount: joinedRows.length,
        finalDashboardRows: dashboardDataset.length
      }
    };
  }, [sensorData, financialData]);

  // Helper info for selected lineage map node details
  const activeLineageNodeDetail = useMemo(() => {
    return lineageNodes.find(node => node.id === selectedNodeId);
  }, [selectedNodeId]);

  const activeLineageEdgeDetail = useMemo(() => {
    return lineageEdges.find(edge => edge.target === selectedNodeId || edge.source === selectedNodeId);
  }, [selectedNodeId]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased">
      {/* Toast Alert for Copy Actions */}
      <AnimatePresence>
        {copyFeedback && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-slate-800"
          >
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-sm font-medium">{copyFeedback} copied successfully!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER BAR */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-slate-100 rounded-lg text-slate-900 border border-slate-200">
                <Database className="h-5 w-5" />
              </span>
              <h1 id="app-title" className="text-xl font-bold text-slate-900 tracking-tight font-sans">
                Automated Data Catalog & Lineage Tool
              </h1>
            </div>
            <p className="text-xs text-slate-500 font-mono">
              Working Student Portfolio Demonstration • Renewable Energy SCADA & Finance Pipeline
            </p>
          </div>

          {/* Quick status indicators highlighting professional metadata rigor */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-100 font-mono">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              GDPR Core Protected
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-100 font-mono">
              <Award className="h-3.5 w-3.5 text-indigo-600" />
              FAIR-Aligned
            </div>
            <button 
              onClick={handleResetData}
              className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 text-xs font-medium rounded-full transition-all border border-slate-200 font-mono"
              title="Reset data tables to default starting values"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Inputs
            </button>
          </div>
        </div>
      </header>

      {/* SUB-NAVBAR TABS */}
      <div className="bg-white border-b border-slate-200 sticky top-[73px] z-30 px-6 py-2">
        <div className="max-w-7xl mx-auto flex items-center overflow-x-auto gap-2 scrollbar-none">
          <button
            onClick={() => setActiveTab("playground")}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === "playground"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Database className="h-4 w-4" />
            1. Ingestion Simulator
          </button>
          <button
            onClick={() => setActiveTab("catalog")}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === "catalog"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <FileJson className="h-4 w-4" />
            2. Automated Data Catalog
          </button>
          <button
            onClick={() => {
              setActiveTab("lineage");
              setSelectedNodeId("filter_and_validate");
            }}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === "lineage"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Network className="h-4 w-4" />
            3. End-to-End Lineage DAG
          </button>
          <button
            onClick={() => setActiveTab("python")}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === "python"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <Terminal className="h-4 w-4" />
            4. Python Script Studio
          </button>
          <button
            onClick={() => setActiveTab("resume")}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
              activeTab === "resume"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            <FileText className="h-4 w-4" />
            5. Resume & Governance Hub
          </button>
        </div>
      </div>

      {/* CORE APPLICATION CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        
        {/* VIEW 1: INGESTION SIMULATOR */}
        {activeTab === "playground" && (
          <div className="space-y-6">
            
            {/* Header info card */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="text-lg font-bold text-slate-900">1. Pipeline Ingestion & Sandbox</h2>
              <p className="text-slate-600 text-sm max-w-4xl">
                This stage represents the **Raw Data Layer** of the renewable energy company. Below are two distinct, heterogenous raw datasets mimicking streaming telemetry and structured ledger files. 
                Any modifications or additions made here will automatically re-run the metadata compiler and recalculate the line-by-line transformations in the subsequent steps!
              </p>
              
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-xs text-blue-800 flex items-start gap-2.5">
                <Info className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold">Hiring Manager Tip:</strong> Notice that <code className="font-semibold bg-blue-100 px-1 rounded">WTG-003</code> is deliberately initialized with a malfunctioning negative windspeed of <code className="font-semibold bg-blue-100 px-1 rounded">-1.0 m/s</code>. Our automated pipeline cleansing stage (Stage 1 in Tab 3) is designed to flag and filter this record, while redacting the PII owner fields.
                </div>
              </div>
            </div>

            {/* Simulated Data Input Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Add New Stream telemetry form */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Plus className="h-4.5 w-4.5 text-slate-900" />
                  <h3 className="font-bold text-slate-900 text-sm">Simulate Telemetry Stream</h3>
                </div>

                <form onSubmit={handleAddSensorRecord} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1 font-mono">ASSET ID (SELECT REGISTERED WIND TURBINE)</label>
                    <select
                      value={newAssetId}
                      onChange={(e) => setNewAssetId(e.target.value)}
                      className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    >
                      <option value="WTG-001">WTG-001 (Vattenfall Berlin)</option>
                      <option value="WTG-002">WTG-002 (Vattenfall Hamburg)</option>
                      <option value="WTG-003">WTG-003 (Ørsted Nord)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1 font-mono">WIND SPEED (m/s)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newWindSpeed}
                      onChange={(e) => setNewWindSpeed(Number(e.target.value))}
                      className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      required
                    />
                    <span className="text-[10px] text-slate-400">Values &lt; 0 will be filtered out as anomalies by lineage steps.</span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1 font-mono">POWER GENERATED OUTPUT (kW)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newPowerOutput}
                      onChange={(e) => setNewPowerOutput(Number(e.target.value))}
                      className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1 font-mono">SCADA CONTROLLER STATUS</label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as any)}
                      className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    >
                      <option value="Active">Active</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Anomaly">Anomaly</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-950 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold font-mono tracking-wider transition-colors flex items-center justify-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    INGEST SAMPLE TELEMETRY
                  </button>
                </form>

                <div className="pt-2 border-t border-slate-100">
                  <div className="text-xs text-slate-400 flex items-center justify-between">
                    <span>Active Telemetry Records:</span>
                    <span className="font-mono text-slate-700 font-semibold">{sensorData.length}</span>
                  </div>
                  <div className="text-xs text-slate-400 flex items-center justify-between mt-1">
                    <span>Active Financial Records:</span>
                    <span className="font-mono text-slate-700 font-semibold">{financialData.length}</span>
                  </div>
                </div>
              </div>

              {/* Data View Tables */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* IoT Dataset (SCADA Telemetry) */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="bg-slate-50 px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                      <h3 className="font-bold text-slate-900 text-xs font-mono tracking-tight">DATASET A: raw_turbine_iot_sensors</h3>
                    </div>
                    <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-100 font-mono px-2 py-0.5 rounded">
                      Storage: AWS S3 Bucket
                    </span>
                  </div>

                  <div className="overflow-x-auto max-h-56">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100/50 text-slate-500 font-semibold font-mono border-b border-slate-200">
                          <th className="px-4 py-2.5">AssetID</th>
                          <th className="px-4 py-2.5">Timestamp (UTC)</th>
                          <th className="px-4 py-2.5">WindSpeed (m/s)</th>
                          <th className="px-4 py-2.5">PowerOutput (kW)</th>
                          <th className="px-4 py-2.5">TurbineStatus</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {sensorData.map((row, i) => (
                          <tr 
                            key={i} 
                            className={`hover:bg-slate-50/55 transition-colors ${row.WindSpeed < 0 ? 'bg-red-50 text-red-700' : ''}`}
                          >
                            <td className="px-4 py-2.5 font-bold text-slate-900">{row.AssetID}</td>
                            <td className="px-4 py-2.5 text-slate-500">{row.Timestamp}</td>
                            <td className="px-4 py-2.5 font-semibold">
                              {row.WindSpeed}
                              {row.WindSpeed < 0 && (
                                <span className="ml-1 bg-red-100 px-1 py-0.2 rounded text-[9px] uppercase font-bold text-red-800">
                                  Anomaly!
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 font-semibold">{row.PowerOutput} kW</td>
                            <td className="px-4 py-2.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                row.TurbineStatus === "Active" 
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                                  : row.TurbineStatus === "Maintenance" 
                                  ? "bg-amber-50 text-amber-700 border border-amber-100" 
                                  : "bg-rose-50 text-rose-700 border border-rose-100"
                              }`}>
                                {row.TurbineStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Financial Dataset Ledger */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="bg-slate-50 px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                      <h3 className="font-bold text-slate-900 text-xs font-mono tracking-tight">DATASET B: raw_turbine_financials</h3>
                    </div>
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 font-mono px-2 py-0.5 rounded">
                      Storage: PostgreSQL Database
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100/50 text-slate-500 font-semibold font-mono border-b border-slate-200">
                          <th className="px-4 py-2.5">AssetID</th>
                          <th className="px-4 py-2.5">Operator</th>
                          <th className="px-4 py-2.5">MaintenanceCost (EUR/mo)</th>
                          <th className="px-4 py-2.5">BudgetOwner (PII - Sensitive)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {financialData.map((row, i) => (
                          <tr key={i} className="hover:bg-slate-50/55 transition-colors">
                            <td className="px-4 py-2.5 font-bold text-slate-900">{row.AssetID}</td>
                            <td className="px-4 py-2.5 text-slate-600">{row.Operator}</td>
                            <td className="px-4 py-2.5 font-semibold text-slate-900">
                              €{row.MaintenanceCost.toLocaleString()}
                            </td>
                            <td className="px-4 py-2.5 text-slate-400 flex items-center gap-1.5">
                              <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-semibold text-[10px] border border-slate-200">
                                {row.BudgetOwner}
                              </span>
                              <span className="text-[9px] text-slate-400 italic">RBAC Guarded</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

            </div>

            {/* Quick transition trigger */}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveTab("catalog")}
                className="bg-slate-900 hover:bg-slate-800 text-white font-medium px-5 py-3 rounded-xl transition-all flex items-center gap-2 shadow-sm text-sm"
              >
                Go to Step 2: Automated Data Catalog
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

          </div>
        )}

        {/* VIEW 2: AUTOMATED DATA CATALOG */}
        {activeTab === "catalog" && (
          <div className="space-y-6">
            
            {/* Header info card */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900">2. Automated Data Catalog (JSON Generator)</h2>
                  <p className="text-slate-600 text-sm max-w-4xl">
                    By parsing physical data shapes programmatically, we extract technical datatypes and automatically marry them with business schemas, ownership stewards, classification badges, and FAIR validation rules.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleCopy(catalogJSONString, "Data Catalog JSON")}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs bg-slate-100 hover:bg-slate-200 font-semibold rounded-lg text-slate-700 transition border border-slate-200 font-mono"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    COPY JSON
                  </button>
                  <button 
                    onClick={() => handleDownloadJSON(catalogJSONString, "wind_turbine_data_catalog.json")}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs bg-slate-900 hover:bg-slate-800 font-semibold rounded-lg text-white transition font-mono"
                  >
                    <Download className="h-3.5 w-3.5" />
                    DOWNLOAD CATALOG
                  </button>
                </div>
              </div>
            </div>

            {/* Dual Pane Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Pane: Interactive Metadata Explorer Tree */}
              <div className="lg:col-span-7 space-y-6">
                
                {liveCatalog.map((dataset) => (
                  <div key={dataset.datasetName} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    
                    {/* Dataset Header */}
                    <div className="bg-slate-50/70 p-4 border-b border-slate-200 flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Database className="h-4.5 w-4.5 text-slate-950" />
                          <h3 className="font-bold text-slate-900 text-sm font-mono">{dataset.datasetName}</h3>
                        </div>
                        <p className="text-xs text-slate-500 italic">{dataset.description}</p>
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded font-mono ${
                        dataset.classification === "Operational Data" 
                          ? "bg-blue-50 text-blue-700 border border-blue-100" 
                          : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                      }`}>
                        {dataset.classification}
                      </span>
                    </div>

                    {/* Meta summary block */}
                    <div className="grid grid-cols-2 border-b border-slate-100 bg-slate-50/10 text-xs font-mono p-3">
                      <div>
                        <span className="text-slate-400">Owner Steward: </span>
                        <strong className="text-slate-700">{dataset.owner}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400">URI Location: </span>
                        <strong className="text-slate-700 break-all text-[10px]">{dataset.location}</strong>
                      </div>
                    </div>

                    {/* Fields schemas */}
                    <div className="divide-y divide-slate-100">
                      {dataset.fields.map((field) => (
                        <div key={field.fieldName} className="p-4 hover:bg-slate-50/30 transition-all space-y-2">
                          <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                            <div className="flex items-center gap-1.5 font-mono">
                              <span className="font-bold text-slate-900">{field.fieldName}</span>
                              <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                                {field.dataType}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-1.5">
                              <span className={`px-2 py-0.2 text-[9px] font-bold rounded font-mono ${
                                field.classification === "PII" 
                                  ? "bg-rose-50 text-rose-700 border border-rose-100" 
                                  : field.classification === "Financial Data" 
                                  ? "bg-amber-50 text-amber-700 border border-amber-100" 
                                  : "bg-slate-100 text-slate-600 border border-slate-200"
                              }`}>
                                {field.classification}
                              </span>
                            </div>
                          </div>

                          <p className="text-xs text-slate-600 font-sans leading-relaxed">
                            {field.businessDescription}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px] font-mono pt-1.5 border-t border-slate-100/60">
                            <div>
                              <span className="text-slate-400">Field Owner:</span> <span className="text-slate-700">{field.owner}</span>
                            </div>
                            <div>
                              <span className="text-indigo-600 font-bold">FAIR Principles:</span> <span className="text-slate-600 bg-indigo-50/50 text-[9px] px-1.5 rounded">{field.fairPrincipleAlign}</span>
                            </div>
                          </div>

                          <div className="text-[10px] font-mono bg-slate-50 p-2 rounded border border-slate-100 flex items-center gap-2">
                            <span className="text-slate-400">Latest Live Profiled Value:</span>
                            <span className="font-bold text-slate-800">
                              {typeof field.exampleValue === 'object' ? JSON.stringify(field.exampleValue) : String(field.exampleValue)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                ))}

              </div>

              {/* Right Pane: Live JSON representation */}
              <div className="lg:col-span-5 flex flex-col h-[650px] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
                <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex items-center justify-between text-xs text-slate-300 font-mono">
                  <div className="flex items-center gap-1.5">
                    <FileJson className="h-4 w-4 text-amber-400" />
                    <span>wind_turbine_catalog.json</span>
                  </div>
                  <span className="bg-slate-700 text-[10px] text-amber-300 border border-amber-300/30 px-1.5 py-0.2 rounded font-mono uppercase font-bold tracking-wider">
                    Auto-compiling
                  </span>
                </div>
                <div className="flex-1 p-4 overflow-y-auto text-xs font-mono text-emerald-400 scrollbar-thin scrollbar-thumb-slate-700 leading-relaxed bg-slate-950">
                  <pre>{catalogJSONString}</pre>
                </div>
              </div>

            </div>

            {/* Navigation button */}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  setActiveTab("lineage");
                  setSelectedNodeId("filter_and_validate");
                }}
                className="bg-slate-900 hover:bg-slate-800 text-white font-medium px-5 py-3 rounded-xl transition-all flex items-center gap-2 shadow-sm text-sm"
              >
                Go to Step 3: End-to-End Lineage DAG Map
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

          </div>
        )}

        {/* VIEW 3: END-TO-END LINEAGE DAG */}
        {activeTab === "lineage" && (
          <div className="space-y-6">
            
            {/* Header info card */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="text-lg font-bold text-slate-900">3. End-to-End Data Lineage & DAG flow</h2>
              <p className="text-slate-600 text-sm max-w-4xl">
                Lineage tracking guarantees structural integrity by tracing how raw fields migrate through analytical filters, schema integrations, and KPI aggregation algorithms. 
                <strong className="text-slate-950"> Click on any element in the pipeline diagram below</strong> to review the columns modified, organizational ownership, and the Python transformation code applied!
              </p>
            </div>

            {/* DAG Map & Detail Panel Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Visual DAG Map */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6 min-h-[480px]">
                
                {/* Visual flowchart container */}
                <div className="flex-1 flex flex-col justify-around gap-8 relative py-4">
                  
                  {/* Sources row */}
                  <div className="grid grid-cols-2 gap-4">
                    {lineageNodes.filter(n => n.type === "source").map(node => (
                      <button
                        key={node.id}
                        onClick={() => setSelectedNodeId(node.id)}
                        className={`p-4 rounded-xl border text-left transition-all relative group ${
                          selectedNodeId === node.id
                            ? "bg-indigo-50 border-indigo-500 shadow-md ring-2 ring-indigo-500/10"
                            : "bg-white border-slate-200 hover:border-slate-400 hover:shadow-sm"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
                          <span className="text-indigo-600 font-bold uppercase tracking-wider text-[9px] bg-indigo-50 px-1.5 py-0.2 rounded border border-indigo-100">
                            RAW SOURCE
                          </span>
                          <span className="text-slate-400 text-[10px] group-hover:text-slate-700 font-medium">Click to inspect</span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">{node.label}</h4>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{node.description}</p>
                      </button>
                    ))}
                  </div>

                  {/* Flow Arrow Indicator spacer */}
                  <div className="flex justify-center my-[-10px]">
                    <div className="h-6 w-0.5 bg-slate-200 relative">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white text-[10px] text-slate-400 font-mono border border-slate-200 rounded px-1 scale-90">
                        PIPELINE
                      </div>
                    </div>
                  </div>

                  {/* Transform steps stack */}
                  <div className="space-y-4">
                    {lineageNodes.filter(n => n.type === "transformation").map((node, index) => (
                      <div key={node.id} className="flex flex-col items-center">
                        {index > 0 && (
                          <div className="h-4 w-0.5 bg-slate-200 mb-2"></div>
                        )}
                        <button
                          onClick={() => setSelectedNodeId(node.id)}
                          className={`w-full p-4 rounded-xl border text-left transition-all relative group ${
                            selectedNodeId === node.id
                              ? "bg-amber-50 border-amber-500 shadow-md ring-2 ring-amber-500/10"
                              : "bg-white border-slate-200 hover:border-slate-400 hover:shadow-sm"
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
                            <span className="text-amber-600 font-bold uppercase tracking-wider text-[9px] bg-amber-50 px-1.5 py-0.2 rounded border border-amber-100">
                              TRANSFORM {index + 1}
                            </span>
                            <span className="text-slate-400 text-[10px] group-hover:text-slate-700 font-medium">Click to inspect</span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm">{node.label}</h4>
                          <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{node.description}</p>
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Flow Arrow Indicator spacer */}
                  <div className="flex justify-center my-[-10px]">
                    <div className="h-6 w-0.5 bg-slate-200 relative">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white text-[10px] text-slate-400 font-mono border border-slate-200 rounded px-1 scale-90">
                        PUBLISH
                      </div>
                    </div>
                  </div>

                  {/* Target layer */}
                  <div>
                    {lineageNodes.filter(n => n.type === "target").map(node => (
                      <button
                        key={node.id}
                        onClick={() => setSelectedNodeId(node.id)}
                        className={`w-full p-4 rounded-xl border text-left transition-all relative group ${
                          selectedNodeId === node.id
                            ? "bg-emerald-50 border-emerald-500 shadow-md ring-2 ring-emerald-500/10"
                            : "bg-white border-slate-200 hover:border-slate-400 hover:shadow-sm"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
                          <span className="text-emerald-600 font-bold uppercase tracking-wider text-[9px] bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-100">
                            ANALYTIC TARGET
                          </span>
                          <span className="text-slate-400 text-[10px] group-hover:text-slate-700 font-medium">Click to inspect</span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">{node.label}</h4>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{node.description}</p>
                      </button>
                    ))}
                  </div>

                </div>

                {/* Legend bar */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-6 text-[11px] font-mono text-slate-400 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-indigo-50 border border-indigo-200 inline-block"></span>
                    <span>Raw Input Layers</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-amber-50 border border-amber-200 inline-block"></span>
                    <span>Transformation Pipes</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-emerald-50 border border-emerald-200 inline-block"></span>
                    <span>BI Serving Layer</span>
                  </div>
                </div>

              </div>

              {/* Right Column: Node Specific Detail Panel */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Node Detail Cards */}
                <div className="bg-slate-900 text-slate-200 rounded-xl overflow-hidden border border-slate-800 shadow-lg flex flex-col h-[520px]">
                  
                  {/* Detail Panel Header */}
                  <div className="bg-slate-800 px-5 py-4 border-b border-slate-700">
                    <h3 className="font-bold text-white text-sm flex items-center gap-2">
                      <Layers className="h-4 w-4 text-indigo-400" />
                      Stage Detail Inspector
                    </h3>
                  </div>

                  <div className="p-5 flex-1 overflow-y-auto space-y-4 text-xs font-sans">
                    
                    {activeLineageNodeDetail ? (
                      <>
                        <div className="space-y-1.5">
                          <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">STAGE LOGICAL IDENTIFIER</span>
                          <h4 className="text-base font-bold text-white font-mono">{activeLineageNodeDetail.id}</h4>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">STAGE PURPOSE DESCRIPTION</span>
                          <p className="text-slate-300 leading-relaxed">{activeLineageNodeDetail.description}</p>
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">DATASET STRUCTURAL OWNER</span>
                          <div className="flex items-center gap-2 text-slate-300 font-mono bg-slate-800/60 p-2 rounded border border-slate-700/50">
                            <User className="h-3.5 w-3.5 text-indigo-400" />
                            <strong>{activeLineageNodeDetail.owner}</strong>
                          </div>
                        </div>

                        {/* Transformation Rule Applied Details */}
                        {activeLineageEdgeDetail && activeLineageEdgeDetail.transformationLogic && (
                          <div className="space-y-1.5 bg-indigo-950/40 border border-indigo-800/30 p-3 rounded-lg">
                            <span className="text-[10px] text-indigo-300 font-mono uppercase tracking-wider block font-semibold">APPLIED LOGICAL TRANSFORM RULE</span>
                            <p className="text-indigo-200 leading-relaxed font-sans">{activeLineageEdgeDetail.transformationLogic}</p>
                          </div>
                        )}

                        {/* Schema Columns Present in this state */}
                        <div className="space-y-2">
                          <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">ACTIVE METRIC COLUMNS ({activeLineageNodeDetail.columns.length})</span>
                          <div className="flex flex-wrap gap-1.5 font-mono">
                            {activeLineageNodeDetail.columns.map(col => (
                              <span 
                                key={col} 
                                className="px-2 py-0.5 bg-slate-800 border border-slate-700 text-slate-300 text-[10px] rounded hover:border-slate-500 transition-colors"
                              >
                                {col}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Python Script Equivalent Logic block snippet */}
                        <div className="space-y-2 pt-2 border-t border-slate-800">
                          <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider block">EQUIVALENT PYTHON PARSING LOGIC</span>
                          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 overflow-x-auto text-[11px] font-mono text-emerald-400 leading-relaxed">
                            {activeNodePythonSnippet(activeLineageNodeDetail.id)}
                          </div>
                        </div>
                      </>
                    ) : (
                      <p className="text-slate-400 text-center py-10">Select a pipeline stage on the left to review telemetry lineages.</p>
                    )}

                  </div>

                </div>

              </div>

            </div>

            {/* LIVE KPI OUTPUT VIEW LAYER */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
                <div className="space-y-0.5">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <TrendingUp className="h-4.5 w-4.5 text-emerald-600" />
                    Target Output Preview: performance_dashboard_dataset
                  </h3>
                  <p className="text-xs text-slate-500">
                    Calculated dynamically by compiling operational SCADA records, removing negative windspeed sensors, redacting sensitive Budget Owners, and running business ROI aggregations.
                  </p>
                </div>
                <div className="text-xs font-mono bg-slate-50 px-2.5 py-1 rounded border border-slate-200 text-slate-600">
                  Total Active Rows: <strong className="text-slate-900">{processedLineageOutput.dashboardDataset.length}</strong>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                      <th className="px-4 py-2.5">AssetID</th>
                      <th className="px-4 py-2.5">Operator</th>
                      <th className="px-4 py-2.5 text-right">AvgWindSpeed (m/s)</th>
                      <th className="px-4 py-2.5 text-right">TotalPowerOutput (kW)</th>
                      <th className="px-4 py-2.5 text-right">MaintenanceCost (EUR)</th>
                      <th className="px-4 py-2.5 text-right text-indigo-600">PowerEfficiencyRatio (kW per m/s)</th>
                      <th className="px-4 py-2.5 text-right text-emerald-600">EstimatedROI_Ratio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {processedLineageOutput.dashboardDataset.map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-2.5 font-bold text-slate-900">{row.AssetID}</td>
                        <td className="px-4 py-2.5 text-slate-600">{row.Operator}</td>
                        <td className="px-4 py-2.5 text-right">{row.AvgWindSpeed}</td>
                        <td className="px-4 py-2.5 text-right font-semibold">{row.TotalPowerOutput.toLocaleString()} kW</td>
                        <td className="px-4 py-2.5 text-right">€{row.MaintenanceCost.toLocaleString()}</td>
                        <td className="px-4 py-2.5 text-right font-bold text-indigo-600 bg-indigo-50/10">
                          {row.PowerEfficiencyRatio}
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-emerald-600 bg-emerald-50/10">
                          {row.EstimatedROI_Ratio}x
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Navigation button */}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveTab("python")}
                className="bg-slate-900 hover:bg-slate-800 text-white font-medium px-5 py-3 rounded-xl transition-all flex items-center gap-2 shadow-sm text-sm"
              >
                Go to Step 4: Python Script Studio
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

          </div>
        )}

        {/* VIEW 4: PYTHON SCRIPT STUDIO */}
        {activeTab === "python" && (
          <div className="space-y-6">
            
            {/* Header info card */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900">4. Executable Python Code (Zero External Dependencies)</h2>
                  <p className="text-slate-600 text-sm max-w-4xl">
                    This Python script replicates the metadata parsing and transformation lineage shown in this web application. It has been crafted to run on any computer with standard Python 3 installed.
                  </p>
                </div>
                <button 
                  onClick={() => handleCopy(pythonScriptText, "Python Script Code")}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs bg-slate-900 hover:bg-slate-800 font-semibold rounded-lg text-white transition font-mono"
                >
                  <Copy className="h-3.5 w-3.5" />
                  COPY COMPLETE SCRIPT
                </button>
              </div>
            </div>

            {/* Instructions list */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2">
                <span className="text-[10px] text-indigo-600 font-bold font-mono uppercase tracking-wider">STEP 1</span>
                <h4 className="font-bold text-slate-900 text-sm">Save Code to File</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Copy the code on the right and save it locally as a file named <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-mono">automated_catalog.py</code> on your computer.
                </p>
              </div>
              <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2">
                <span className="text-[10px] text-indigo-600 font-bold font-mono uppercase tracking-wider">STEP 2</span>
                <h4 className="font-bold text-slate-900 text-sm">Run Core Script</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Open your command terminal, navigate to the file folder and trigger execution with no packages needed:
                  <code className="block mt-1 bg-slate-100 p-1 rounded text-slate-800 font-mono break-all">python automated_catalog.py</code>
                </p>
              </div>
              <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2">
                <span className="text-[10px] text-indigo-600 font-bold font-mono uppercase tracking-wider">STEP 3</span>
                <h4 className="font-bold text-slate-900 text-sm">Verify stdout Output</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  The script will generate and print the full JSON Data Catalog schema, calculate raw outliers, and write the complete lineage mapping DAG arrays directly to your terminal.
                </p>
              </div>
            </div>

            {/* Code Editor Container */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col">
              <div className="bg-slate-800 px-5 py-3 border-b border-slate-700 flex items-center justify-between text-xs text-slate-300 font-mono">
                <div className="flex items-center gap-1.5">
                  <Terminal className="h-4 w-4 text-emerald-400" />
                  <span>automated_catalog.py</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded font-mono font-bold">
                    Python 3.x Compliant
                  </span>
                </div>
              </div>
              
              <div className="p-5 max-h-[500px] overflow-y-auto font-mono text-xs text-slate-300 leading-relaxed bg-slate-950 scrollbar-thin scrollbar-thumb-slate-700">
                <pre>{pythonScriptText}</pre>
              </div>
            </div>

            {/* Navigation button */}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveTab("resume")}
                className="bg-slate-900 hover:bg-slate-800 text-white font-medium px-5 py-3 rounded-xl transition-all flex items-center gap-2 shadow-sm text-sm"
              >
                Go to Step 5: Resume & Governance Portfolio
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

          </div>
        )}

        {/* VIEW 5: RESUME & GOVERNANCE HUB */}
        {activeTab === "resume" && (
          <div className="space-y-6">
            
            {/* Header info card */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900">5. Resume & Data Governance Portfolio Hub</h2>
                  <p className="text-slate-600 text-sm max-w-4xl">
                    Add this project directly to your resume under the Experience or Projects section. We have outlined exactly how your architectural choices align with formal Data Governance and FAIR principles to give you an unfair advantage in student job interviews.
                  </p>
                </div>
                <button 
                  onClick={() => handleCopy(resumeMarkdown, "Resume Markdown text")}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs bg-slate-900 hover:bg-slate-800 font-semibold rounded-lg text-white transition font-mono"
                >
                  <Copy className="h-3.5 w-3.5" />
                  COPY PORTFOLIO TEXT
                </button>
              </div>
            </div>

            {/* Resume Markdown rendering */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Markdown content styled beautifully */}
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 font-sans">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                  <FileText className="h-4.5 w-4.5 text-slate-900" />
                  <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider font-mono">Resume Copyable Section</h3>
                </div>

                <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
                  <div className="bg-slate-50 p-4 border-l-4 border-slate-900 rounded-r-lg">
                    <h4 className="text-sm font-bold text-slate-900 font-mono">AUTOMATED DATA CATALOG & DATA LINEAGE ENGINE</h4>
                    <p className="text-xs text-slate-500 italic mt-0.5">Data Governance Portfolio Prototype</p>
                  </div>

                  <div className="space-y-3">
                    <h5 className="font-bold text-slate-900">Project Architectural Highlights:</h5>
                    <ul className="list-disc pl-5 space-y-2">
                      <li>
                        <strong>Metadata Profiler Daemon:</strong> Developed a program with zero dependencies that scans raw datasets, infers technical types, automatically joins operational SCADA and financial files on a common key, and outputs structured schema documentation.
                      </li>
                      <li>
                        <strong>Lineage DAG Mapping:</strong> Traced continuous transformation stages from telemetry outlier filtering to KPI formulas. Ensures transparency and provides root-cause analysis metrics during hardware anomalies.
                      </li>
                      <li>
                        <strong>FAIR Compliance Alignment:</strong> Guaranteed full alignment with international data stewardship policies:
                        <ul className="list-circle pl-5 mt-1 space-y-1">
                          <li><em>Findable:</em> Uniform global identifiers <code className="bg-slate-100 px-1 py-0.2 rounded font-mono">AssetID</code> across operational databases.</li>
                          <li><em>Accessible:</em> Documented connection endpoints subject to strict Role-Based Access Controls.</li>
                          <li><em>Interoperable:</em> Enforces standardized vocabulary domain arrays and standard ISO dating protocols.</li>
                          <li><em>Reusable:</em> Standard physical telemetry units (<code className="font-mono text-[10px]">kW</code>, <code className="font-mono text-[10px]">m/s</code>, <code className="font-mono text-[10px]">EUR</code>) registered on metrics.</li>
                        </ul>
                      </li>
                      <li>
                        <strong>Privacy Compliance Redaction:</strong> Safeguarded Personally Identifiable Information (PII) by incorporating programmatic redactors preventing restricted credentials like Budget Owners from leaking into downstream analytics reporting.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Right Column: Educational Study Guide & Interview Prep */}
              <div className="lg:col-span-5 space-y-6">
                
                <div className="bg-slate-900 text-slate-100 rounded-xl p-5 border border-slate-800 shadow-md space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                    <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
                    <h3 className="font-bold text-white text-xs uppercase tracking-wider font-mono">Working Student Interview Prep</h3>
                  </div>

                  <p className="text-slate-300 text-xs leading-relaxed">
                    Renewable energy companies operate massive, complex IoT streaming grids. They look for working students who understand that **raw code isn't enough** — data must be governed, secure, and clean. Prepare for these interview questions:
                  </p>

                  <div className="space-y-3 pt-2">
                    <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700/50 space-y-1 text-xs">
                      <strong className="text-indigo-300 font-mono block">Q1: Why is Data Lineage critical for Wind Turbines?</strong>
                      <span className="text-slate-300 block">
                        "If our wind-power performance estimates show lower output, we must trace back to see if the error is a broken rotor anemometer yielding negative speeds, or a calculation bug in our analytics layer. Lineage points us to the exact source instantly."
                      </span>
                    </div>

                    <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700/50 space-y-1 text-xs">
                      <strong className="text-indigo-300 font-mono block">Q2: How does this align with FAIR principles?</strong>
                      <span className="text-slate-300 block">
                        "By documenting exactly where our S3 streaming assets reside, enforcing standardized keys, masking sensitive employee identifiers to comply with privacy rules, and registering precise units of measure (kW and m/s) on our metrics."
                      </span>
                    </div>

                    <div className="p-3 bg-slate-800/80 rounded-lg border border-slate-700/50 space-y-1 text-xs">
                      <strong className="text-indigo-300 font-mono block">Q3: Why build your own catalog tool prototype?</strong>
                      <span className="text-slate-300 block">
                        "To prove I understand the mechanics of metadata management. Understanding how to parse, extract, and format catalogs in JSON enables me to help deploy enterprise data products safely."
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-950/20 text-emerald-800 rounded-xl p-5 border border-emerald-900/10 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-900">
                    <Sparkles className="h-4.5 w-4.5 text-emerald-700" />
                    <h4 className="font-bold text-sm">FAIR Principles Deep-Dive</h4>
                  </div>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    Hiring teams love seeing standard principles on resume headers. In this app, we integrated:
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-white/60 p-2 rounded border border-emerald-900/5">
                      <strong className="block text-emerald-950 font-mono">FINDABLE (F)</strong>
                      Standardized <code className="bg-emerald-100 px-0.5 rounded font-mono">AssetID</code> primary keys.
                    </div>
                    <div className="bg-white/60 p-2 rounded border border-emerald-900/5">
                      <strong className="block text-emerald-950 font-mono">ACCESSIBLE (A)</strong>
                      Explicit PostgreSQL and S3 paths cataloged with RBAC parameters.
                    </div>
                    <div className="bg-white/60 p-2 rounded border border-emerald-900/5">
                      <strong className="block text-emerald-950 font-mono">INTEROPERABLE (I)</strong>
                      ISO dates and standard Status vocabularies.
                    </div>
                    <div className="bg-white/60 p-2 rounded border border-emerald-900/5">
                      <strong className="block text-emerald-950 font-mono">REUSABLE (R)</strong>
                      Precise physical dimensions (<code className="font-mono text-[10px]">kW</code> & <code className="font-mono text-[10px]">m/s</code>) listed on fields.
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

      </main>

      {/* FOOTER METADATA FOOTNOTE */}
      <footer className="border-t border-slate-200 bg-white px-6 py-6 mt-12 text-center text-xs text-slate-400 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <span>Automated Data Catalog & Lineage Tool • Candidate Portfolio Sandbox</span>
          <span>Designed with absolute accuracy & compliance standards. UTC 2026</span>
        </div>
      </footer>
    </div>
  );
}

// Helper to provide Python snippets in the lineage details panel
function activeNodePythonSnippet(nodeId: string): string {
  switch (nodeId) {
    case "raw_sensors":
      return `# Ingest raw sensor telemetry
RAW_IOT_SENSORS = [
    {"AssetID": "WTG-001", "WindSpeed": 12.4, "PowerOutput": 1850.5},
    {"AssetID": "WTG-002", "WindSpeed": 14.5, "PowerOutput": 2100.0}
]`;
    case "raw_financials":
      return `# Ingest administrative financials
RAW_FINANCIAL_RECORDS = [
    {"AssetID": "WTG-001", "Operator": "Vattenfall", "MaintenanceCost": 4500.0}
]`;
    case "filter_and_validate":
      return `# Cleanse SCADA anomalies & Redact sensitive PII
scada_clean = [row for row in RAW_IOT_SENSORS if row["WindSpeed"] >= 0]
for row in RAW_FINANCIAL_RECORDS:
    row.pop("BudgetOwner", None)  # GDPR Redaction`;
    case "join_assets":
      return `# INNER JOIN operational SCADA & Commercial metrics
merged_data = []
for sens in scada_clean:
    for fin in financial_masked:
        if sens["AssetID"] == fin["AssetID"]:
            merged_data.append({**sens, **fin})`;
    case "derive_kpis":
      return `# Aggregate measurements by Asset and calculate KPIs
avg_wind = total_wind_speed / readings_count
power_efficiency = total_power / total_wind_speed
roi_ratio = (total_power * tariff) / maintenance_cost`;
    case "performance_dashboard_dataset":
      return `# Compile final pre-aggregated reporting table
final_dashboard_rows.append({
    "AssetID": asset_id,
    "AvgWindSpeed": round(avg_wind, 2),
    "PowerEfficiencyRatio": power_efficiency,
    "EstimatedROI_Ratio": roi_ratio
})`;
    default:
      return `# System pipeline node execution...`;
  }
}
