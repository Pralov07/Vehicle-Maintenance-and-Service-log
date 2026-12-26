import CrudPage from "../components/crud/CrudPage";
import { useAuth } from "../hooks/useAuth";

const fields = [{ name: "title", label: "Title" }, { name: "body", label: "Message" }];

export default function NoticesPage() {
  const { user } = useAuth();
  return <CrudPage title="Notices" subtitle="Updates from the AutoLog admin." path="/notices" fields={fields} canEdit={user.role === "admin"} />;
}
