import { Composition } from "remotion";
import { BakuMainScene } from "./scenes/BakuMainScene";
import { StyleFrameA } from "./styleframes/StyleFrameA";
import { StyleS05 } from "./brainrot/styleframes/StyleS05";
import { StyleS16 } from "./brainrot/styleframes/StyleS16";
import { LanceParkedIt, type LanceProps } from "./brainrot/LanceParkedIt";
import { UnhingedGP } from "./brainrot/ep2/UnhingedGP";
import ep2Plan from "../brainrot/ep2/plan.json";
import { TitaniumLegs } from "./brainrot/ep3/TitaniumLegs";
import ep3Plan from "../brainrot/ep3/plan.json";
import { SeatSwap } from "./brainrot/ep4/SeatSwap";
import ep4Plan from "../brainrot/ep4/plan.json";
import { RealJobs } from "./brainrot/ep5/RealJobs";
import ep5Plan from "../brainrot/ep5/plan.json";
import { TeamBoss } from "./brainrot/ep6/TeamBoss";
import { TheFight } from "./brainrot/ep7/TheFight";
import ep7Plan from "../brainrot/ep7/plan.json";
import { FerrariJob } from "./brainrot/ep8/FerrariJob";
import ep8Plan from "../brainrot/ep8/plan.json";
import ep6Plan from "../brainrot/ep6/plan.json";

/** 1:52 at 30 fps (3360 frames): plenty for Reels and half the render time of 60 fps */
export const REEL_SECONDS = 112;
export const REEL_FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GhostLapBakuReel"
        component={BakuMainScene}
        durationInFrames={REEL_SECONDS * REEL_FPS}
        fps={REEL_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StyleFrameA"
        component={StyleFrameA}
        durationInFrames={30}
        fps={REEL_FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="LanceParkedIt"
        component={LanceParkedIt}
        durationInFrames={3450}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ cut: "uncensored", music: true } satisfies LanceProps}
      />
      <Composition id="UnhingedGP" component={UnhingedGP} durationInFrames={ep2Plan.duration_frames} fps={30} width={1080} height={1920} />
      <Composition id="TitaniumLegs" component={TitaniumLegs} durationInFrames={ep3Plan.duration_frames} fps={30} width={1080} height={1920} />
      <Composition id="SeatSwap" component={SeatSwap} durationInFrames={ep4Plan.duration_frames} fps={30} width={1080} height={1920} />
      <Composition id="RealJobs" component={RealJobs} durationInFrames={ep5Plan.duration_frames} fps={30} width={1080} height={1920} />
      <Composition id="TeamBoss" component={TeamBoss} durationInFrames={ep6Plan.duration_frames} fps={30} width={1080} height={1920} />
      <Composition id="TheFight" component={TheFight} durationInFrames={ep7Plan.duration_frames} fps={30} width={1080} height={1920} />
      <Composition id="FerrariJob" component={FerrariJob} durationInFrames={ep8Plan.duration_frames} fps={30} width={1080} height={1920} />
      <Composition id="BrainrotStyleS16" component={StyleS16} durationInFrames={75} fps={30} width={1080} height={1920} />
      <Composition id="BrainrotStyleS05" component={StyleS05} durationInFrames={75} fps={30} width={1080} height={1920} />
    </>
  );
};
