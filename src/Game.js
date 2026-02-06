// Game.js - Dungeon Mayhem Card Battle Game

// Helper to shuffle deck
const shuffle = (deck) => {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Character Definitions
const CHARACTERS = {
  BARBARIAN: {
    name: 'Sutha the Barbarian',
    maxHP: 12,
    startingCards: 3,
    emoji: '⚔️',
  },
  WIZARD: {
    name: 'Azzan the Wizard',
    maxHP: 10,
    startingCards: 4,
    emoji: '🔮',
  },
};

// Card Types for each character
const BARBARIAN_CARDS = [
  { name: 'Mighty Axe', type: 'ATTACK', value: 3, playAgain: false },
  { name: 'Whirlwind', type: 'ATTACK', value: 2, playAgain: true },
  { name: 'Battle Rage', type: 'ATTACK', value: 4, playAgain: false },
  { name: 'Quick Strike', type: 'ATTACK', value: 1, playAgain: true },
  { name: 'Iron Shield', type: 'SHIELD', value: 2, playAgain: false },
  { name: 'War Cry', type: 'DRAW', value: 2, playAgain: false },
  { name: 'Regenerate', type: 'HEAL', value: 3, playAgain: false },
];

const WIZARD_CARDS = [
  { name: 'Fireball', type: 'ATTACK', value: 3, playAgain: false },
  { name: 'Magic Missile', type: 'ATTACK', value: 2, playAgain: true },
  { name: 'Lightning Bolt', type: 'ATTACK', value: 4, playAgain: false },
  { name: 'Arcane Blast', type: 'ATTACK', value: 1, playAgain: true },
  { name: 'Mage Armor', type: 'SHIELD', value: 3, playAgain: false },
  { name: 'Arcane Study', type: 'DRAW', value: 3, playAgain: false },
  { name: 'Healing Potion', type: 'HEAL', value: 2, playAgain: false },
];

// Helper to create a character deck
const createDeck = (character) => {
  const cardPool = character === 'BARBARIAN' ? BARBARIAN_CARDS : WIZARD_CARDS;
  let deck = [];
  
  // Create a balanced deck
  cardPool.forEach(card => {
    const copies = card.type === 'ATTACK' ? 3 : 2;
    for (let i = 0; i < copies; i++) {
      deck.push({ ...card, id: `${card.name}_${i}` });
    }
  });
  
  return shuffle(deck);
};

export const DungeonBrawl = {
  name: 'dungeon-mayhem',

  setup: () => {
    // Initialize game with 2 players
    const players = {
      '0': {
        character: 'BARBARIAN',
        hp: CHARACTERS.BARBARIAN.maxHP,
        maxHP: CHARACTERS.BARBARIAN.maxHP,
        hand: [],
        deck: createDeck('BARBARIAN'),
        discard: [],
        shields: [],
      },
      '1': {
        character: 'WIZARD',
        hp: CHARACTERS.WIZARD.maxHP,
        maxHP: CHARACTERS.WIZARD.maxHP,
        hand: [],
        deck: createDeck('WIZARD'),
        discard: [],
        shields: [],
      },
    };

    // Draw starting hands
    Object.keys(players).forEach(id => {
      const player = players[id];
      const startingCards = CHARACTERS[player.character].startingCards;
      for (let i = 0; i < startingCards; i++) {
        if (player.deck.length > 0) {
          player.hand.push(player.deck.pop());
        }
      }
    });

    return { players };
  },

  turn: {
    onBegin: ({ G, ctx }) => {
      const player = G.players[ctx.currentPlayer];
      if (!player) return;

      // Draw one card at the start of turn
      if (player.deck.length === 0 && player.discard.length > 0) {
        // Reshuffle discard into deck
        player.deck = shuffle([...player.discard]);
        player.discard = [];
      }

      if (player.deck.length > 0) {
        player.hand.push(player.deck.pop());
      }
    },
  },

  moves: {
    playCard: ({ G, ctx, events }, cardIndex, targetPlayerId = null) => {
      const player = G.players[ctx.currentPlayer];
      if (!player || cardIndex >= player.hand.length) return;

      const card = player.hand[cardIndex];
      if (!card) return;

      // Remove card from hand
      player.hand.splice(cardIndex, 1);
      
      // Execute card effect
      if (card.type === 'ATTACK') {
        if (targetPlayerId !== null) {
          const target = G.players[targetPlayerId];
          let damage = card.value;

          // Shields absorb damage
          while (damage > 0 && target.shields.length > 0) {
            const shield = target.shields.shift();
            damage -= shield.value;
            target.discard.push(shield);
          }
          
          // Apply remaining damage
          if (damage > 0) {
            target.hp = Math.max(0, target.hp - damage);
          }
        }
        player.discard.push(card);
      } 
      else if (card.type === 'HEAL') {
        player.hp = Math.min(player.hp + card.value, player.maxHP);
        player.discard.push(card);
      }
      else if (card.type === 'SHIELD') {
        player.shields.push(card);
      }
      else if (card.type === 'DRAW') {
        for (let i = 0; i < card.value; i++) {
          // Reshuffle if needed
          if (player.deck.length === 0 && player.discard.length > 0) {
            player.deck = shuffle([...player.discard]);
            player.discard = [];
          }
          if (player.deck.length > 0) {
            player.hand.push(player.deck.pop());
          }
        }
        player.discard.push(card);
      }

      // End turn unless card has "play again" effect
      if (!card.playAgain) {
        events.endTurn();
      }
    },
  },

  endIf: ({ G }) => {
    // Check if any player has been defeated
    const alive = Object.keys(G.players).filter(id => G.players[id].hp > 0);
    if (alive.length === 1) {
      return { winner: alive[0] };
    }
  },
};