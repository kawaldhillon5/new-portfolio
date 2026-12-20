import { Title } from '../components/Title';
import { Mycelium } from '../components/Mycelium';
import { PcControl } from '../components/PcControl';
import CaliberTrack from '../components/Caliber';
import { OtherProjectsTeaser } from '../components/OtherProjectsTeaser';

export const HomePage = () => {
  return (
    <main>
      <Title />
      <Mycelium />
      <PcControl />
      <CaliberTrack />
      <OtherProjectsTeaser />
    </main>
  );
};
