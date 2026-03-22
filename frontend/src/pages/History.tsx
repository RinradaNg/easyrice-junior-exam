import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Input,
  Space,
  Popconfirm,
  message,
  Card,
  Typography,
} from "antd";
import {
  SearchOutlined,
  DeleteOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { api } from "../api/api";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";

const { Title, Text } = Typography;

export default function History() {
  const [list, setList] = useState<any[]>([]);
  const [searchText, setSearchText] = useState("");
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const primaryColor = "#007d3c"; 

  // =========================
  // โหลดข้อมูล
  // =========================
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/history");
      const sortedData = res.data.sort((a: any, b: any) => 
        dayjs(b.createdAt).unix() - dayjs(a.createdAt).unix()
      );
      setList(sortedData);
    } catch (err) {
      message.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // =========================
  // Search by ID
  // =========================
  const handleSearch = async () => {
    if (!searchText) {
      fetchData();
      return;
    }

    try {
      const res = await api.get(`/history/${searchText}`);
      setList(res.data ? [res.data] : []);
    } catch {
      message.error("Data not found");
      setList([]);
    }
  };

  // =========================
  // Delete
  // =========================
  const handleDelete = async () => {
    try {
      await api.delete("/history", {
        data: { ids: selectedRowKeys },
      });

      message.success("Deleted successfully");
      setSelectedRowKeys([]);
      fetchData();
    } catch {
      message.error("Delete failed");
    }
  };

  // =========================
  // Columns
  // =========================
  const columns = [
    {
      title: "Date - Time",
      dataIndex: "createdAt",
      width: 180,
      render: (date: string) => dayjs(date).format("DD/MM/YYYY HH:mm:ss"),
    },
    {
      title: "Inspection ID",
      dataIndex: "id",
      width: 180,
    },
    {
      title: "Name",
      dataIndex: "name",
    },
    {
      title: "Standard",
      dataIndex: "standardName",
    },
    {
      title: "Note",
      dataIndex: "note",
      ellipsis: true,
    },
    {
      title: "Action",
      width: 120,
      align: "center" as const,
      render: (_: any, record: any) => (
        <Button
          type="text"
          icon={<EyeOutlined style={{ color: primaryColor }} />}
          onClick={(e) => {
            e.stopPropagation(); 
            navigate(`/result/${record.id}`, { state: { from: "history" } });
          }}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <div style={{ width: "100%", padding: "24px", minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <div style={{ width: "100%", maxWidth: "1600px", margin: "0 auto" }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
          <Space direction="vertical" size={0}>
            <Title level={2} style={{ margin: 0, color: primaryColor, fontWeight: 500 }}>
              Inspection History
            </Title>
            <Text type="secondary">Review and manage your past rice quality inspections</Text>
          </Space>
          
          <Button 
            type="primary" 
            size="large" 
            style={{ backgroundColor: primaryColor, borderColor: primaryColor, height: 45, borderRadius: 8 }}
            onClick={() => navigate("/")}
          >
            Back To Home
          </Button>
        </div>

        <Card bordered={false} style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <Space>
              <Input
                placeholder="Search by Inspection ID"
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: 280 }}
                allowClear
                onPressEnter={handleSearch}
              />
              <Button type="primary" onClick={handleSearch} style={{ backgroundColor: primaryColor }}>
                Search
              </Button>
              <Button onClick={fetchData}>Clear</Button>
            </Space>

            {selectedRowKeys.length > 0 && (
              <Popconfirm
                title={`Delete ${selectedRowKeys.length} items?`}
                onConfirm={handleDelete}
                okText="Delete"
                cancelText="Cancel"
              >
                <Button danger icon={<DeleteOutlined />}>
                  Delete selected ({selectedRowKeys.length})
                </Button>
              </Popconfirm>
            )}
          </div>

          <Table
            rowSelection={{
              selectedRowKeys,
              onChange: (keys) => setSelectedRowKeys(keys),
            }}
            columns={columns}
            dataSource={list}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
            scroll={{ x: 1000 }}
            onRow={(record) => ({
              style: { cursor: 'pointer' },
              onClick: () => navigate(`/result/${record.id}`, { state: { from: "history" } }),
            })}
          />
        </Card>

        <div style={{ textAlign: 'center', marginTop: 32, opacity: 0.4 }}>
          <Text disabled>© 2026 EASYRICE AI - Quality Management System</Text>
        </div>
      </div>
    </div>
  );
}