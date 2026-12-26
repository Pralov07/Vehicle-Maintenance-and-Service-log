import CrudPage from "../../components/crud/CrudPage";

const fields = [
  { name: "title", label: "Document name" },
  { name: "expires_on", label: "Expiry date", type: "date", optional: true },
];

export default function DocumentsPage() {
  return <CrudPage title="Vehicle documents" subtitle="Bluebook, insurance and pollution test papers." path="/documents" fields={fields} canEdit withFile />;
}
