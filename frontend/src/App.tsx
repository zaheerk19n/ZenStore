import { useSelector } from "react-redux";

import type { RootState } from "./redux/store";
import ZenStoreLoader from "./components/common/ZenStoreLoader";
import ServicesKeepAlive from "./components/system/ServicesKeepAlive";

function App() {
  const loadingCount = useSelector(
    (state: RootState) => state.loading.loadingCount
  );

  const isLoading = loadingCount > 0;

  return (
    <>
      <ServicesKeepAlive />

      {isLoading && <ZenStoreLoader />}

      ZenStore
    </>
  );
}

export default App;