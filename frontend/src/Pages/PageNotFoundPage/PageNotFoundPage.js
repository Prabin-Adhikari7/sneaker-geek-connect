import {
  useEffect,
  useNavigate,
  useState,
  React,
} from "../../Utils/CustomUtils";
import { Footer, Header } from "../../Components/AllComponentIndex";

import NoDataFound from "../../Components/Others/NoDataFound";

function PageNotFound() {
  const [counter, setCounter] = useState(3);
  const navigate = useNavigate();
  function componentDidMount() {
    setTimeout(() => {
      navigate("/");
    }, 15000);
  }
  useEffect(() => {
    componentDidMount();
    const timer =
      counter > 0 && setInterval(() => setCounter(counter - 1), 1000);
    return () => clearInterval(timer);
  }, [counter]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <div style={{ flex: 1 }}>
        <NoDataFound />
      </div>
      <Footer />
    </div>
  );
}

export default PageNotFound;
