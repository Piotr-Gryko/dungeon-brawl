import React, { useState } from 'react';

// --- STYLES ---
const cardStyle = {
  border: '1px solid #333',
  borderRadius: '5px',
  padding: '10px',
  margin: '5px',
  width: '100px',
  height: '140px',
  backgroundColor: '#fff',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  cursor: 'pointer',
  boxShadow: '2px 2px 5px rgba(0,0,0,0.2)',
  position: 'relative',
};

const playerAreaStyle = {
  border: '1px solid #ccc',
  padding: '20px',
  margin: '10px',
  minWidth: '200px',
  borderRadius: '8px',
  transition: 'background-color 0.2s',
};

// --- COMPONENT ---
export function DungeonBoard({ ctx, G, moves, playerID }) {
  // 1. HOOKS MUST BE FIRST (Before any return statements)
  const [selectedCard, setSelectedCard] = useState(null);

  // 2. SAFETY CHECK
  const currentPlayer = G.players[playerID];

  if (!currentPlayer) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', paddingTop: '100px' }}>
        <h2>🎮 Loading Dungeon Mayhem...</h2>
        <p>Preparing your battle...</p>
      </div>
    );
  }

  const characterInfo = currentPlayer.character === 'BARBARIAN' 
    ? { name: 'Sutha the Barbarian', emoji: '⚔️' }
    : { name: 'Azzan the Wizard', emoji: '🔮' };

  // 3. Game State Helpers
  const isMyTurn = playerID === ctx.currentPlayer;
  const isGameOver = ctx.gameover;

  // --- HANDLERS ---

  const handleCardClick = (index, card) => {
    if (!isMyTurn || isGameOver) return;

    // Toggle selection off if clicking the same card
    if (selectedCard === index) {
      setSelectedCard(null);
      return;
    }

    if (card.type === 'ATTACK') {
      // If attack, we select it and wait for a target click
      setSelectedCard(index);
    } else {
      // Immediate effect (Heal, Shield, Draw)
      moves.playCard(index);
      setSelectedCard(null);
    }
  };

  const handleTargetClick = (targetID) => {
    // Only allow targeting if an Attack card is selected
    if (selectedCard !== null) {
      moves.playCard(selectedCard, targetID);
      setSelectedCard(null);
    }
  };

  // --- RENDER HELPERS ---

  const renderPlayerArea = (id) => {
    const p = G.players[id];
    const isMe = id === playerID;
    
    // Valid target if: An attack card is selected AND the player is NOT me
    const isTargetable = selectedCard !== null && !isMe;

    // Calculate dynamic styles
    let borderColor = '#ccc';
    if (isTargetable) borderColor = 'red';
    else if (isMe) borderColor = 'blue';

    return (
      <div 
        key={id} 
        style={{
          ...playerAreaStyle,
          backgroundColor: isTargetable ? '#ffe6e6' : (isMe ? '#e6f3ff' : '#f9f9f9'),
          cursor: isTargetable ? 'pointer' : 'default',
          borderWidth: isTargetable ? '3px' : '2px',
          borderColor: borderColor
        }}
        onClick={() => isTargetable && handleTargetClick(id)}
      >
        <h3 style={{ margin: '0 0 10px 0' }}>
          {p.character === 'BARBARIAN' ? '⚔️' : '🔮'} {p.character === 'BARBARIAN' ? 'Sutha' : 'Azzan'}
          {isMe && ' (You)'}
        </h3>
        
        <div style={{ fontSize: '1.2em', marginBottom: '10px' }}>
          ❤️ HP: <strong style={{ color: p.hp <= 3 ? 'red' : 'inherit' }}>{p.hp}/{p.maxHP}</strong>
        </div>
        
        <div style={{ fontSize: '0.9em', marginBottom: '10px', color: '#666' }}>
          🃏 Cards: {p.hand.length} | 📚 Deck: {p.deck.length}
        </div>

        {/* Render Shields in play */}
        <div>
          <strong>🛡️ Active Shields ({p.shields.length})</strong>
          <div style={{ display: 'flex', gap: '5px', marginTop: '5px', flexWrap: 'wrap' }}>
            {p.shields.length === 0 && <small style={{color: '#999'}}>No shields</small>}
            {p.shields.map((card, i) => (
                <div key={i} style={{
                    border: '1px solid #666', 
                    borderRadius: '4px',
                    padding: '4px', 
                    backgroundColor: '#e0e0e0', 
                    fontSize: '0.8em'
                }}>
                    {card.name} ({card.value})
                </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // --- MAIN RENDER ---

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', backgroundColor: '#fafafa', minHeight: '100vh' }}>
      
      {/* HEADER INFO */}
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#2c3e50', color: 'white', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0 }}>
              {characterInfo.emoji} {characterInfo.name}
            </h2>
          </div>
          <div style={{ textAlign: 'right' }}>
            {isGameOver ? (
              <h2 style={{ color: '#f39c12', margin: 0 }}>🏆 VICTORY!</h2>
            ) : (
              <h2 style={{ margin: 0, color: isMyTurn ? '#2ecc71' : '#95a5a6' }}>
                {isMyTurn ? "🟢 Your Turn" : "⏳ Opponent's Turn"}
              </h2>
            )}
          </div>
        </div>
        {selectedCard !== null && (
          <div style={{ marginTop: '10px', padding: '8px', backgroundColor: '#e74c3c', borderRadius: '4px', textAlign: 'center' }}>
            ⚔️ ATTACK READY! Click an opponent to strike.
          </div>
        )}
      </div>

      {/* BATTLEFIELD (ALL PLAYERS) */}
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        {Object.keys(G.players).map(id => renderPlayerArea(id))}
      </div>

      <hr style={{ margin: '30px 0' }} />

      {/* YOUR HAND */}
      <h3>🖐️ Your Hand</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        {currentPlayer.hand.length === 0 && <p>No cards in hand.</p>}
        
        {currentPlayer.hand.map((card, index) => {
          const isSelected = index === selectedCard;
          return (
            <div 
              key={index} 
              style={{
                  ...cardStyle, 
                  backgroundColor: isSelected ? '#fffae6' : 'white',
                  border: isSelected ? '2px solid orange' : (card.playAgain ? '2px solid gold' : '1px solid #333'),
                  transform: isSelected ? 'translateY(-10px)' : 'none',
                  transition: 'transform 0.2s',
                  opacity: (!isMyTurn || isGameOver) ? 0.6 : 1
              }}
              onClick={() => handleCardClick(index, card)}
            >
              <div>
                <strong>{card.name}</strong>
                <div style={{ fontSize: '0.8em', color: '#555', marginTop: '4px' }}>{card.type}</div>
              </div>

              <div style={{fontSize: '24px', textAlign:'center', margin: '10px 0'}}>
                  {card.type === 'ATTACK' && `⚔️ ${card.value}`}
                  {card.type === 'SHIELD' && `🛡️ ${card.value}`}
                  {card.type === 'HEAL' && `❤️ +${card.value}`}
                  {card.type === 'DRAW' && `🃏 +${card.value}`}
              </div>

              {card.playAgain && (
                <div style={{ 
                    position: 'absolute', 
                    bottom: '5px', 
                    right: '5px', 
                    fontSize: '10px', 
                    backgroundColor: 'gold', 
                    padding: '2px 4px', 
                    borderRadius: '4px' 
                }}>
                    ⚡ Free Action
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}