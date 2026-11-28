import { Composition } from "remotion";
import { BakuMainScene } from "./scenes/BakuMainScene";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GhostLapBakuReel"
        component={BakuMainScene}
        durationInFrames={6720}
        fps={60}
        width={1080}
        height={1920}
      />
    </>
  );
};
