// App.js
import React from 'react';
import { Client } from 'boardgame.io/react';
import { Local } from 'boardgame.io/multiplayer';
import { DungeonBrawl } from './Game';
import { DungeonBoard } from './Board';

// Create a SINGLE client with Local multiplayer
const App = () => {
  // Create the client inside the component so both views use the same instance
  const DungeonClient = Client({
    game: DungeonBrawl,
    board: DungeonBoard,
    numPlayers: 2,
    multiplayer: Local(),
  });

  return (
    <div>
      <div style={{ display: 'flex' }}>
          <div style={{flex: 1, borderRight: '5px solid #333'}}>
              <h4 style={{textAlign: 'center', background: '#ddd', margin: 0, padding: '10px'}}>Player 0</h4>
              <DungeonClient playerID="0" />
          </div>
          <div style={{flex: 1}}>
              <h4 style={{textAlign: 'center', background: '#ddd', margin: 0, padding: '10px'}}>Player 1</h4>
              <DungeonClient playerID="1" />
          </div>
      </div>
    </div>
  );
};

export default App;