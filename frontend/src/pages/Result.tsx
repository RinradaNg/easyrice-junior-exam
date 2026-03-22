import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Card,
  Table,
  Button,
  Spin,
  Row,
  Col,
  Statistic,
  Tag,
  Empty,
  Typography,
  Space,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { 
  ArrowLeftOutlined, 
  EditOutlined, 
  FileSearchOutlined, 
  PieChartOutlined,
  InfoCircleOutlined
} from "@ant-design/icons";
import { api } from "../api/api";
import dayjs from "dayjs";

const { Title, Text } = Typography;

// =========================
// TYPES
// =========================
type CompositionItem = {
  name: string;
  length?: string;
  actual: string;
};

type DefectItem = {
  name: string;
  actual: string;
};

type ResultType = {
  totalSample: number;
  composition: CompositionItem[];
  defect: DefectItem[];
};

type DataType = {
  id: string;
  name: string;
  standardName?: string;
  standardId?: string;
  note?: string;
  price?: number;
  datetime?: string;
  samplingPoint?: string[];
  createdAt: string;
  updatedAt: string;
  result: ResultType;
};

export default function Result() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from || "/";
  const [data, setData] = useState<DataType | null>(null);
  const [loading, setLoading] = useState(true);

  const primaryColor = "#007d3c"; 

  // =========================
  // FETCH
  // =========================
  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    api
      .get<DataType>(`/history/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => {
        console.error("Fetch error:", err);
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: 120 }}>
        <Spin size="large" />
        <p style={{ marginTop: 12 }}>Analyzing quality data...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <Empty description="Data not found" style={{ marginTop: 120 }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate("/")}>Back</Button>
        </Space>
      </Empty>
    );
  }

  // =========================
  // HELPERS
  // =========================
  const nameMap: Record<string, string> = {
    white: "White Rice",
    yellow: "Yellow Rice",
    chalky: "Chalky Rice",
    paddy: "Paddy",
    red: "Red Rice",
    damage: "Damaged Rice",
    glutinous: "Glutinous Rice",
    total: "Total Defects",
  };

  const getColor = (val: string) => {
    const num = parseFloat(val);
    if (num === 0) return "default";
    if (num < 5) return "orange";
    return "red";
  };

  const getImageByName = (name: string) => {
    if (name.includes("เต็ม") || name.toLowerCase().includes("whole")) return "/images/whole.png";
    if (name.includes("หัก") || name.toLowerCase().includes("broken")) return "/images/broken.png";
    return "/images/defect.png";
  };

  // =========================
  // TABLE COLUMNS
  // =========================
  const columnsComposition: ColumnsType<CompositionItem> = [
    {
      title: "Image",
      dataIndex: "name",
      width: 80,
      render: (name: string) => (
        <img
          src={getImageByName(name)}
          alt={name}
          style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover", border: "1px solid #f0f0f0" }}
        />
      ),
    },
    { title: "Name", dataIndex: "name" },
    { title: "Length (mm)", dataIndex: "length", align: "center", render: (v) => v || "-" },
    {
      title: "Actual (%)",
      dataIndex: "actual",
      align: "right",
      render: (val: string) => <Tag color="blue" style={{ borderRadius: 4 }}>{val}%</Tag>,
    },
  ];

  const columnsDefect: ColumnsType<DefectItem> = [
    {
      title: "Type",
      dataIndex: "name",
      render: (text: string) => nameMap[text] || text,
    },
    {
      title: "Actual (%)",
      dataIndex: "actual",
      align: "right",
      render: (val: string) => <Tag color={getColor(val)} style={{ borderRadius: 4 }}>{val}%</Tag>,
    },
  ];

  return (
    <div style={{ width: "100%", padding: "24px", minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <div style={{ width: "100%", maxWidth: "1600px", margin: "0 auto" }}>
        
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
          <Space direction="vertical" size={0}>
            <Title level={2} style={{ margin: 0, color: primaryColor, fontWeight: 500 }}><FileSearchOutlined /> Inspection Result</Title>
            <Text type="secondary">Detailed assessment for: {data.name}</Text>
          </Space>
          <Space>
            <Button size="large" icon={<ArrowLeftOutlined />} onClick={() => from === "history" ? navigate("/history") : navigate("/")}>Back</Button>
            <Button size="large" type="primary" icon={<EditOutlined />} style={{ backgroundColor: primaryColor }} onClick={() => id && navigate(`/edit/${id}`)}>Edit</Button>
          </Space>
        </div>

        {/* SUMMARY DASHBOARD */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
              <Statistic title={<Text type="secondary">Inspection ID</Text>} value={data.id} valueStyle={{ fontSize: 14 }} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
              <Statistic title={<Text type="secondary">Total Grains</Text>} value={data.result?.totalSample || 0} suffix="pcs" />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
              <Statistic title={<Text type="secondary">Created Date</Text>} value={dayjs(data.createdAt).format("DD/MM/YYYY")} />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card bordered={false} style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
              <Statistic title={<Text type="secondary">Price Reference</Text>} value={data.price || 0} prefix="฿" precision={2} />
            </Card>
          </Col>
        </Row>

        <Row gutter={[24, 24]}>
          <Col xs={24} xl={8}>
            <Card 
              title={<Space style={{ fontWeight: 400 }}><InfoCircleOutlined /> Basic Information</Space>} 
              style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)", height: '100%' }}
            >
              <Space direction="vertical" size={16} style={{ width: '100%' }}>
                <div><Text type="secondary" style={{ display: 'block' }}>Name:</Text><Text>{data.name}</Text></div>
                <div><Text type="secondary" style={{ display: 'block' }}>Standard:</Text><Tag color="blue" style={{ marginTop: 4 }}>{data.standardName || data.standardId}</Tag></div>
                {data.samplingPoint && (
                  <div><Text type="secondary" style={{ display: 'block' }}>Sampling Point:</Text>
                    <Space wrap style={{ marginTop: 4 }}>{data.samplingPoint.map(p => <Tag key={p}>{p}</Tag>)}</Space>
                  </div>
                )}
                {data.datetime && <div><Text type="secondary" style={{ display: 'block' }}>Sampling Time:</Text><Text>{data.datetime}</Text></div>}
                <div><Text type="secondary" style={{ display: 'block' }}>Notes:</Text><Text>{data.note || "-"}</Text></div>
              </Space>
            </Card>
          </Col>

          <Col xs={24} xl={16}>
            <Space direction="vertical" size={24} style={{ width: '100%' }}>
              <Card 
                title={<Space style={{ fontWeight: 400 }}><PieChartOutlined /> Composition Analysis</Space>} 
                bordered={false} 
                style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }} 
                bodyStyle={{ padding: 0 }}
              >
                <Table<CompositionItem> 
                  dataSource={data.result.composition} 
                  columns={columnsComposition} 
                  rowKey={(r, i) => `${r.name}-${i}`} 
                  pagination={false} 
                  size="middle" 
                  scroll={{ x: true }} 
                />
              </Card>

              <Card 
                title={<Space style={{ fontWeight: 400 }}><FileSearchOutlined /> Defect Assessment</Space>} 
                bordered={false} 
                style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }} 
                bodyStyle={{ padding: 0 }}
              >
                <Table<DefectItem> 
                  dataSource={data.result.defect} 
                  columns={columnsDefect} 
                  rowKey={(r, i) => `${r.name}-${i}`} 
                  pagination={false} 
                  size="middle" 
                  scroll={{ x: true }} 
                />
              </Card>
            </Space>
          </Col>
        </Row>

        <div style={{ textAlign: 'center', marginTop: 48, paddingBottom: 24, opacity: 0.4 }}>
          <Text disabled>© 2026 EASYRICE AI - Professional Rice Inspection System</Text>
        </div>
      </div>
    </div>
  );
}