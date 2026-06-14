import { useState } from "react";
import { Sidebar } from "./components/Sidebar.jsx";
import { GasPricePill } from "./components/GasPricePill.jsx";
import { ThemeToggle } from "./components/ThemeToggle.jsx";
import { ConnectButton } from "./components/ConnectButton.jsx";
import { StatusBar } from "./components/StatusBar.jsx";
import { Icon } from "./components/Icon.jsx";
import { DeployPage } from "./pages/DeployPage.jsx";
import { TokensPage } from "./pages/TokensPage.jsx";
import { useWallet } from "./hooks/useWallet.js";
import { useTokens } from "./hooks/useTokens.js";

export default function App() {
  const wallet = useWallet();
  const { tokens, addToken, setVerified } = useTokens();
  const [page, setPage] = useState("deploy");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="theme-surface h-full flex bg-app text-app">
      <Sidebar
        active={page}
        onNavigate={setPage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 shrink-0 flex items-center gap-3 px-4 sm:px-6 border-b border-app bg-card">
          <button
            className="lg:hidden text-app"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Icon name="menu" className="w-6 h-6" />
          </button>

          <h1 className="font-bold text-app hidden sm:block">
            Arc Token Terminal
          </h1>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <GasPricePill />
            <ThemeToggle />
            <ConnectButton
              hasWallet={wallet.hasWallet}
              connected={wallet.connected}
              connecting={wallet.connecting}
              address={wallet.address}
              gasBalance={wallet.gasBalance}
              onArc={wallet.onArc}
              onConnect={wallet.connect}
              onDisconnect={wallet.disconnect}
            />
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          {page === "deploy" ? (
            <DeployPage
              wallet={wallet}
              onDeployed={(token) => addToken(token)}
            />
          ) : (
            <TokensPage
              tokens={tokens}
              onNavigateDeploy={() => setPage("deploy")}
              onVerify={setVerified}
            />
          )}
        </main>

        <StatusBar />
      </div>
    </div>
  );
}
