import packageJson from "../../package.json";
import {isRunningStandalone} from "@skedwards88/shared-components/src/logic/isRunningStandalone";
import Share from "@skedwards88/shared-components/src/components/Share";
import {useMetadataContext} from "@skedwards88/shared-components/src/components/MetadataContextProvider";
import type {DisplayState} from "./App";

export default function ExtendedMenu({
  setDisplay,
}: {
  setDisplay: React.Dispatch<React.SetStateAction<DisplayState>>;
}): React.JSX.Element {
  const {userId, sessionId} = useMetadataContext();

  return (
    <div className="App" id="extendedMenu">
      <h1>Crossjig</h1>
      <button
        onClick={() => {
          setDisplay("rules");
        }}
      >
        <div id="rulesIcon" className="extendedMenuIcon" />
        <span>How to play</span>
      </button>

      <button
        onClick={() => {
          setDisplay("custom");
        }}
      >
        <div id="customIcon" className="extendedMenuIcon" />
        <span>Create a custom crossjig</span>
      </button>

      <button
        onClick={() => {
          setDisplay("adventure");
        }}
      >
        <div id="adventureIcon" className="extendedMenuIcon" />
        <span>Adventure mode</span>
      </button>

      <button
        onClick={() => {
          setDisplay("settings");
        }}
      >
        <div id="settingsIcon" className="extendedMenuIcon" />
        <span>Settings</span>
      </button>

      <Share
        appName="Crossjig"
        text="Check out this word puzzle!"
        url="https://crossjig.com"
        origin="extended menu"
        content={
          <>
            <div id="shareIcon" className="extendedMenuIcon" />
            <span>Share</span>
          </>
        }
        userId={userId}
        sessionId={sessionId}
      />

      {!isRunningStandalone() ? (
        <button
          onClick={() => {
            setDisplay("installOverview");
          }}
        >
          <div id="installIcon" className="extendedMenuIcon" />
          <span>Install (offline play)</span>
        </button>
      ) : (
        <></>
      )}

      <button
        onClick={() => {
          setDisplay("moreGames");
        }}
      >
        <div id="heartIcon" className="extendedMenuIcon" />
        <span>More games like this</span>
      </button>

      <button
        onClick={() => {
          setDisplay("heart");
        }}
      >
        <div id="infoIcon" className="extendedMenuIcon" />
        <span>Info and feedback</span>
      </button>

      <button
        onClick={() => {
          setDisplay("game");
        }}
      >
        <div id="backIcon" className="extendedMenuIcon" />
        <span>Return to game</span>
      </button>
      <small id="version">version {packageJson.version}</small>
    </div>
  );
}
