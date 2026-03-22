import { useEffect, useState } from "react";
import {
  Form,
  Input,
  Button,
  Card,
  InputNumber,
  DatePicker,
  Checkbox,
  message,
  Spin,
  Typography,
  Row,
  Col,
  Space,
  Select,
} from "antd";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeftOutlined, SaveOutlined, EditOutlined } from "@ant-design/icons";
import { api } from "../api/api";
import dayjs from "dayjs";

const { Title, Text } = Typography;

export default function Edit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [standards, setStandards] = useState<any[]>([]); // สำหรับเก็บรายการมาตรฐานทั้งหมด
  const primaryColor = "#007d3c"; 

  // =========================
  // FETCH DATA
  // =========================
  useEffect(() => {
    // 1. โหลดรายชื่อ Standard ทั้งหมดมาเตรียมไว้
    const fetchStandards = api.get("/standard");
    // 2. โหลดข้อมูลเดิมของ Inspection นี้
    const fetchHistory = api.get(`/history/${id}`);

    Promise.all([fetchStandards, fetchHistory])
      .then(([resStandards, resHistory]) => {
        setStandards(resStandards.data);
        
        const data = resHistory.data;
        form.setFieldsValue({
          name: data.name,
          standardId: data.standardId, 
          note: data.note,
          price: data.price,
          samplingPoint: data.samplingPoint || [],
          datetime: data.datetime
            ? dayjs(data.datetime, "DD/MM/YYYY HH:mm:ss")
            : null,
        });
        setLoading(false);
      })
      .catch(() => {
        message.error("Failed to load data");
        setLoading(false);
      });
  }, [id, form]);

  // =========================
  // SUBMIT
  // =========================
  const onFinish = async (values: any) => {
    try {
      const payload = {
        ...values,
        datetime: values.datetime
          ? values.datetime.format("DD/MM/YYYY HH:mm:ss")
          : null,
      };

      await api.put(`/history/${id}`, payload);
      message.success("Updated successfully!");
      navigate(`/result/${id}`);
    } catch (err) {
      message.error("Update failed");
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: 120 }}>
        <Spin size="large" />
        <p style={{ marginTop: 12 }}>Loading data...</p>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", padding: "24px", minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <div style={{ width: "100%", maxWidth: "1600px", margin: "0 auto" }}>
        
        {/* HEADER */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Space direction="vertical" size={0}>
            <Title level={2} style={{ margin: 0, color: primaryColor, fontWeight: 500 }}>
              <EditOutlined /> Edit Inspection
            </Title>
            <Text type="secondary">Inspection ID: {id}</Text>
          </Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(`/result/${id}`)}>
            Back to Result
          </Button>
        </div>

        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Row gutter={[24, 24]}>
            <Col xs={24} xl={8}>
              <Card title="Core Settings" bordered={false} style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                <Form.Item 
                  name="name" 
                  label="Inspection Name" 
                  rules={[{ required: true, message: 'Please enter a name' }]}
                >
                  <Input size="large" />
                </Form.Item>

                <Form.Item 
                  name="standardId" 
                  label="Quality Standard"
                  rules={[{ required: true, message: 'Please select a standard' }]}
                >
                  <Select placeholder="Select Standard" size="large">
                    {standards.map((s) => (
                      <Select.Option key={s.id} value={s.id}>{s.name}</Select.Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item name="price" label="Price (THB)">
                  <InputNumber
                    min={0}
                    max={100000}
                    precision={2}
                    style={{ width: "100%" }}
                    size="large"
                  />
                </Form.Item>

                <Form.Item name="datetime" label="Sampling Date/Time">
                  <DatePicker
                    showTime
                    format="DD/MM/YYYY HH:mm:ss"
                    style={{ width: "100%" }}
                    size="large"
                  />
                </Form.Item>
                
                <Form.Item name="samplingPoint" label="Sampling Point">
                  <Checkbox.Group>
                    <Space wrap>
                      <Checkbox value="Front End">Front End</Checkbox>
                      <Checkbox value="Back End">Back End</Checkbox>
                      <Checkbox value="Other">Other</Checkbox>
                    </Space>
                  </Checkbox.Group>
                </Form.Item>
              </Card>
            </Col>

            <Col xs={24} xl={16}>
              <Card title="Observations" bordered={false} style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.05)", marginBottom: 24 }}>
                <Form.Item name="note" label="Additional Notes">
                  <Input.TextArea 
                    rows={12} 
                    placeholder="Enter notes here..." 
                  />
                </Form.Item>
              </Card>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <Button size="large" style={{ width: 120 }} onClick={() => navigate(`/result/${id}`)}>
                  Cancel
                </Button>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  size="large" 
                  icon={<SaveOutlined />}
                  style={{ width: 180, backgroundColor: primaryColor, borderColor: primaryColor }}
                >
                  Save Changes
                </Button>
              </div>
            </Col>
          </Row>
        </Form>
      </div>
    </div>
  );
}