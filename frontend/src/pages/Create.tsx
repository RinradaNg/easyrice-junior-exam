import { useEffect, useState } from "react";
import {
  Form,
  Input,
  Button,
  Select,
  Card,
  InputNumber,
  DatePicker,
  Checkbox,
  message,
  Upload,
  Typography,
  Row,
  Col,
  Space,
} from "antd";
import { UploadOutlined, HistoryOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { api } from "../api/api";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;

export default function Create() {
  const [standards, setStandards] = useState<any[]>([]);
  const [rawData, setRawData] = useState<any[] | null>(null);
  const [uploading, setUploading] = useState(false);

  const navigate = useNavigate();
  const [form] = Form.useForm();

  // =========================
  // โหลด Standard
  // =========================
  useEffect(() => {
    api
      .get("/standard")
      .then((res) => setStandards(res.data))
      .catch(() => message.error("โหลด Standard ไม่สำเร็จ"));
  }, []);

  // =========================
  // 📂 Upload JSON (ULTRA SAFE)
  // =========================
  const handleUpload = (file: any) => {
    setUploading(true);

    const reader = new FileReader();

    reader.onload = (e: any) => {
      try {
        const json = JSON.parse(e.target.result);

        if (!Array.isArray(json)) {
          throw new Error("INVALID_FORMAT");
        }

        const isValid = json.every((item: any) => {
          return (
            typeof item === "object" &&
            typeof item.length === "number" &&
            typeof item.weight === "number" &&
            typeof item.shape === "string" &&
            typeof item.type === "string"
          );
        });

        if (!isValid) {
          throw new Error("INVALID_STRUCTURE");
        }

        if (json.length === 0) {
          throw new Error("EMPTY");
        }

        setRawData(json);
        message.success(`อัปโหลดสำเร็จ (${json.length} รายการ) ✅`);
      } catch (err: any) {
        console.error(err);
        setRawData(null);

        if (err.message === "INVALID_FORMAT") {
          message.error("ไฟล์ต้องเป็น Array (.json)");
        } else if (err.message === "INVALID_STRUCTURE") {
          message.error("โครงสร้างข้อมูลไม่ถูกต้อง");
        } else if (err.message === "EMPTY") {
          message.error("ไฟล์ว่าง");
        } else {
          message.error("ไฟล์ JSON ไม่ถูกต้อง");
        }
      } finally {
        setUploading(false);
      }
    };

    reader.readAsText(file);
    return false;
  };

  // =========================
  // Submit
  // =========================
  const onFinish = async (values: any) => {
    try {
      const payload = {
        ...values,
        datetime: values.datetime
          ? values.datetime.format("DD/MM/YYYY HH:mm:ss")
          : null,
        rawData: rawData || undefined,
      };

      const res = await api.post("/history", payload);
      message.success("สร้างข้อมูลสำเร็จ 🎉");
      navigate(`/result/${res.data.id}`, { state: { from: "/" } });

    } catch (error) {
      message.error("เกิดข้อผิดพลาด");
    }
  };

  return (
    <div style={{ width: "100%", padding: "24px", minHeight: "100vh" }}>
      <div style={{ maxWidth: "1600px", margin: "0 auto", marginBottom: 32 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <Space direction="vertical" size={0}>
            <Title level={2} style={{ margin: 0, color: "#007d3c" }}>
              <PlusCircleOutlined /> Create Inspection
            </Title>
            <Text type="secondary">กรอกข้อมูลเพื่อตรวจสอบคุณภาพข้าวด้วยระบบ AI</Text>
          </Space>
          <Button 
            size="large" 
            icon={<HistoryOutlined />} 
            onClick={() => navigate("/history")}
          >
            History
          </Button>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            samplingPoint: [],
          }}
          style={{ marginTop: 24 }}
        >
          <Row gutter={[32, 32]}>
            <Col xs={24} xl={16}>
              <Card title={<Text strong>Basic Information</Text>} style={{ borderRadius: 16, boxShadow: "0 4px 15px rgba(0,0,0,0.05)" }}>
                <Row gutter={16}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="name"
                      label="Inspection Name"
                      rules={[{ required: true, message: "กรุณากรอกชื่อการตรวจสอบ" }]}
                    >
                      <Input placeholder="เช่น ล็อตข้าวพรีเมียม A1" size="large" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      name="standardId"
                      label="Standard Selection"
                      rules={[{ required: true, message: "กรุณาเลือกเกณฑ์มาตรฐาน" }]}
                    >
                      <Select placeholder="เลือกมาตรฐานที่ต้องการใช้" size="large">
                        {standards.map((s) => (
                          <Select.Option key={s.id} value={s.id}>
                            {s.name}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col> 
                </Row>

                <Form.Item name="note" label="Additional Note">
                  <Input.TextArea rows={6} placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับตัวอย่างข้าว..." />
                </Form.Item>

                <Form.Item name="samplingPoint" label="Sampling Point">
                  <Checkbox.Group style={{ width: "100%" }}>
                    <Row gutter={[0, 8]}>
                      <Col xs={8} sm={8}><Checkbox value="Front End">Front End</Checkbox></Col>
                      <Col xs={8} sm={8}><Checkbox value="Back End">Back End</Checkbox></Col>
                      <Col xs={8} sm={8}><Checkbox value="Other">Other</Checkbox></Col>
                    </Row>
                  </Checkbox.Group>
                </Form.Item>
              </Card>
            </Col>

            <Col xs={24} xl={8}>
              <Card title={<Text strong>Details & Settings</Text>} style={{ borderRadius: 16, boxShadow: "0 4px 15px rgba(0,0,0,0.05)", marginBottom: 24 }}>
                <Form.Item name="price" label="Estimated Price (THB)">
                  <InputNumber
                    min={0}
                    max={100000}
                    precision={2}
                    style={{ width: "100%" }}
                    size="large"
                    placeholder="0.00"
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
              </Card>

              <Card title={<Text strong>Raw Data Sources</Text>} style={{ borderRadius: 16, boxShadow: "0 4px 15px rgba(0,0,0,0.05)" }}>
                <Form.Item label="Upload ข้อมูลดิบ (.json)">
                  <Upload beforeUpload={handleUpload} maxCount={1}>
                    <Button icon={<UploadOutlined />} loading={uploading} block size="large">
                      Upload JSON
                    </Button>
                  </Upload>
                  {rawData && (
                    <div style={{ marginTop: 12, padding: "8px", backgroundColor: "#f6ffed", border: "1px solid #b7eb8f", borderRadius: 8 }}>
                      <Text type="success" strong>✔ ข้อมูลดิบพร้อมแล้ว ({rawData.length} รายการ)</Text>
                    </div>
                  )}
                </Form.Item>

                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  size="large"
                  style={{ height: 55, marginTop: 16, backgroundColor: "#007d3c", fontWeight: 700, borderRadius: 12 }}
                >
                  🚀 SUBMIT INSPECTION
                </Button>
              </Card>
            </Col>
          </Row>
        </Form>
      </div>
    </div>
  );
}