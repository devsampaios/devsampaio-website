import { Link } from 'react-router-dom';
import MiniRunner from './MiniRunner';

const GamesSection = () => (
  <section className="section hm-games" id="games">
    <div className="container">
      <div className="hm-sectionHead">
        <div className="sectionHeader">
          <p className="eyebrow">04 / ARCADE</p>
          <h2 className="sectionTitle">Take a break. Press start.</h2>
        </div>
        <p className="sectionSubtitle">
          Little browser games I built for fun — and to practise game loops, state and canvas.
        </p>
      </div>

      <div className="hm-gamesGrid">
        <Link to="/games/snake" className="hm-game">
          <div className="hm-gameScreen hm-gameScreen--snake" aria-hidden="true">
            <div className="hm-snake"><i /><i /><i /></div>
            <span className="hm-food" />
          </div>
          <div className="hm-gameFoot">
            <span className="hm-gameName">Snake</span>
            <span className="hm-gamePlay hm-gamePlay--lime">PLAY ▶</span>
          </div>
        </Link>

        <Link to="/games/tictactoe" className="hm-game">
          <div className="hm-gameScreen hm-gameScreen--ttt" aria-hidden="true">
            <div className="hm-ttt">
              <span><b className="x">×</b></span><span /><span><b className="o d2">○</b></span>
              <span /><span><b className="x d3">×</b></span><span />
              <span><b className="o d4">○</b></span><span /><span />
            </div>
          </div>
          <div className="hm-gameFoot">
            <span className="hm-gameName">Tic Tac Toe</span>
            <span className="hm-gamePlay hm-gamePlay--violet">PLAY ▶</span>
          </div>
        </Link>

        <div className="hm-game">
          <MiniRunner />
          <div className="hm-gameFoot">
            <span className="hm-gameName">Stick Runner</span>
            <Link to="/games/runner" className="hm-gamePlay hm-gamePlay--orange">FULL GAME ↗</Link>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default GamesSection;
