# Which Dungeon Crawl Stone Soup (CC0) tile each Relic Depths II monster uses.
# value: 'path' or ('path', tint) ; tint = '#rrggbb' or None. Paths are under monster/ unless they start with dungeon/.
BASE = {
 # slime
 'slime': ('amorphous/azure_jelly_new', '#5ae8a0'), 'waterslime': 'amorphous/azure_jelly_new', 'goldslime': 'unique/royal_jelly',
 'm_slime2': ('amorphous/azure_jelly_new', '#a0ff4a'), 'm_slime3': 'amorphous/jelly', 'm_slime4': 'amorphous/azure_jelly_old',
 'm_slime5': 'amorphous/death_ooze_new', 'm_slime6': 'giant_amoeba_new', 'm_slime7': ('amorphous/azure_jelly_new', '#ffd23a'),
 'm_metal1': ('amorphous/azure_jelly_new', '#c8d8e8'), 'm_metal2': ('amorphous/azure_jelly_new', '#fff0c0'), 'm_x3': 'pulsating_lump',
 # wolf
 'wolf': 'animals/wolf', 'bigfang': 'animals/warg', 'fwolf': 'animals/jackal_new', 'ashhound': 'animals/hell_hound_new',
 'leo_trial': ('sphinx_new', '#ff7a2a'), 'fox_trial': ('animals/jackal_old', '#9ad8ff'), 'm_wolf2': ('animals/wolf', '#e8f4ff'),
 'm_wolf3': 'animals/hell_hound_old', 'm_wolf4': ('animals/warg', '#6a4aa8'), 'm_x5': 'animals/war_dog', 'm_x30': ('animals/jackal_new', '#7a5ac8'),
 # bat
 'bat': 'animals/bat', 'minebat': 'animals/giant_bat', 'm_bat2': 'vault/megabat', 'm_bat3': 'vault/gigabat', 'm_x1': 'vault/phase_bat',
 # plant
 'bud': 'fungi_plants/plant', 'poisonbud': 'fungi_plants/oklob_plant', 'm_pl2': 'fungi_plants/plant_crypt', 'm_pl3': 'fungi_plants/vine_stalker',
 'm_pl4': 'fungi_plants/plant_demonic', 'm_x2': 'fungi_plants/briar_patch',
 # goblin
 'goblin': 'goblin_new', 'bandit': 'kobold_new', 'm_gob2': 'gnoll_new', 'm_gob3': 'gnoll_sergeant', 'm_gob4': 'big_kobold_new',
 'm_x6': 'gnoll_shaman', 'tgoblin': ('goblin_old', '#ffd23a'),
 # wisp
 'wisp': 'undead/lost_soul', 'windsprite': 'nonliving/twister_2', 'm_wisp2': ('undead/lost_soul', '#9a6aff'), 'm_wisp3': 'nonliving/orb_of_fire_new',
 'm_x10': 'undead/hungry_ghost',
 # tree
 'rottree': 'fungi_plants/treant', 'm_tree2': 'nonliving/wood_golem', 'm_x21': 'unique/leshy',
 # bird
 'hawk': 'animals/caustic_shrike', 'gull': ('raven', '#e8f0f8'), 'cloudbird': 'hippogriff_new', 'hawk_trial': 'griffon',
 'm_bird2': ('animals/caustic_shrike', '#ffe04a'), 'm_bird3': ('phoenix', '#ff5a1a'), 'm_bird4': 'phoenix', 'm_x20': ('griffon', '#5ab4ff'),
 'm_x28': ('phoenix', '#ffb03a'),
 # golem
 'rockgolem': 'nonliving/stone_golem', 'irongolem': 'nonliving/iron_golem', 'crysgolem': 'nonliving/crystal_golem', 'm_gol2': 'unique/iron_giant',
 'm_gol3': 'nonliving/guardian_golem', 'm_gol4': 'nonliving/electric_golem', 'm_x17': 'nonliving/crystal_guardian', 'm_x31': 'nonliving/spellforged_servitor',
 # skeleton
 'skeleton': 'undead/skeletons/skeleton_humanoid_small_new', 'drowned': 'undead/drowned_soul', 'm_skel2': 'undead/skeletons/skeleton_humanoid_large_new',
 'm_skel3': 'undead/skeletal_warrior_new', 'm_skel4': 'undead/wight_king', 'm_x4': 'undead/skeletons/skeleton_humanoid_small_old',
 # mech (constructs)
 'sentry': 'vault/vault_sentinel', 'machina': ('juggernaut', '#d8b060'), 'm_mech2': 'juggernaut', 'm_mech3': 'vault/vault_warden',
 'm_x13': 'statues/guardian-eyeopen-flame_1', 'm_x27': ('unique/iron_giant', '#c8a060'),
 # knight
 'tia': 'tengu_reaver', 'shadowknight': 'deep_elf_knight_new', 'saren': 'hell_knight_new', 'silent': 'undead/silent_spectre',
 'm_kn1': 'vault/vault_guard_new', 'm_kn2': 'deep_dwarf_death_knight', 'm_kn3': 'death_knight', 'm_x9': 'undead/vampire_knight_new',
 # crab
 'crab': 'animals/fire_crab', 'kingcrab': 'abyss/apocalypse_crab', 'm_crab2': ('undead/zombies/zombie_crab', '#c86a3a'), 'm_crab3': ('animals/fire_crab', '#5ae8d8'),
 # fish
 'leapfish': ('animals/giant_goldfish', '#5ab4ff'), 'whale_trial': 'aquatic/shark_new', 'm_fish2': 'aquatic/shark_old', 'm_fish3': 'animals/giant_goldfish',
 # mage
 'deepmage': 'deep_elf_sorcerer', 'serene': 'merfolk_aquamancer_new', 'm_mage2': 'necromancer_new', 'm_mage3': 'deep_elf_high_priest',
 'm_mage4': 'wizard', 'm_x16': 'deep_elf_blademaster', 'm_x24': 'undead/vampire_mage_new',
 # serpent
 'eel': 'aquatic/electric_eel', 'leviath': 'unique/jormungandr', 'abyss': 'unique/serpent_of_hell', 'm_ser2': 'holy/eastern_dragon',
 # dragon
 'wyvern': 'dragons/wyvern_new', 'elderdragon': 'unique/tiamat_black', 'm_drg1': 'dragons/swamp_dragon_new', 'm_drg2': 'unique/tiamat_red',
 'm_drg3': 'dragons/ice_dragon_new', 'm_drg4': 'dragons/shadow_dragon', 'm_drg5': 'dragons/golden_dragon', 'm_drg6': 'undead/bone_dragon_new',
 # lords
 'silence': 'undead/ancient_lich_new', 'deadking': 'unique/dispater',
 # puddle / pudding
 'm_bub1': ('giant_amoeba_old', '#5ab4ff'), 'm_bub2': 'unique/dissolution_new', 'm_bub3': ('giant_amoeba_old', '#cfefff'),
 'm_pud4': ('brown_ooze', '#3a3040'), 'm_x11': ('brown_ooze', '#ff5a1a'),
 # rabbit
 'm_rab1': 'animals/quokka_new', 'm_rab2': ('animals/quokka_old', '#e84a4a'), 'm_rab3': ('animals/quokka_new', '#d8e8ff'),
 # beast
 'm_bst1': 'animals/catoblepas', 'm_bst2': 'mutant_beast', 'm_bst3': 'animals/elephant_dire_new', 'm_bst4': 'manticore',
 'm_bst5': 'animals/elephant_demonic_new', 'm_x12': 'animals/grizzly_bear',
 # insect
 'm_ins1': 'animals/giant_beetle', 'm_ins2': 'animals/boulder_beetle', 'm_ins3': 'animals/scorpion_new', 'm_ins4': 'animals/giant_centipede',
 'm_ins5': 'animals/emperor_scorpion', 'm_x7': 'animals/boring_beetle',
 # spider
 'm_spi1': 'animals/spider', 'm_spi2': 'animals/wolf_spider_new', 'm_spi3': 'animals/redback_new', 'm_spi4': 'animals/tarantella_new',
 'm_x26': ('animals/jumping_spider_new', '#8a5ae8'),
 # worm
 'm_worm1': 'animals/worm_new', 'm_worm2': 'animals/rock_worm', 'm_worm3': 'lava_worm',
 # ogre
 'm_ogre1': 'ogre_new', 'm_ogre2': 'troll', 'm_ogre3': 'minotaur', 'm_ogre4': 'cyclops_new', 'm_ogre5': 'titan_new',
 # imp
 'm_imp1': 'demons/imp', 'm_imp2': 'demons/white_imp', 'm_imp3': 'demons/iron_imp_new', 'm_imp4': 'demons/rakshasa', 'm_imp5': 'demons/balrug_new',
 'm_x18': 'demons/pit_fiend',
 # gargoyle
 'm_garg1': 'nonliving/gargoyle', 'm_garg2': ('nonliving/gargoyle', '#3a3050'), 'm_garg3': 'nonliving/molten_gargoyle', 'm_x23': 'nonliving/metal_gargoyle',
 # eye
 'm_eye1': 'eyes/giant_eyeball', 'm_eye2': 'eyes/eye_of_draining', 'm_eye3': 'eyes/golden_eye_new', 'm_eye4': 'eyes/great_orb_of_eyes', 'm_x8': 'eyes/shining_eye_new',
 # ghost
 'm_ghost1': 'undead/ghost_new', 'm_ghost2': 'undead/shadow_new', 'm_ghost3': 'undead/eidolon', 'm_ghost4': 'undead/shadow_wraith', 'm_x19': 'undead/freezing_wraith',
 # mummy
 'm_mum1': 'undead/mummy', 'm_mum2': 'undead/guardian_mummy', 'm_mum3': 'undead/greater_mummy', 'm_x15': 'undead/mummy_priest',
 # mushroom
 'm_mush1': 'fungi_plants/wandering_mushroom_new', 'm_mush2': ('fungi_plants/wandering_mushroom_old', '#8a9aff'), 'm_mush3': 'fungi_plants/deathcap',
 'm_mush4': 'fungi_plants/hyperactive_ballistomycete',
 # cactus
 'm_cac1': 'fungi_plants/thorn_hunter', 'm_cac2': ('fungi_plants/thorn_hunter', '#c8b04a'), 'm_cac3': 'fungi_plants/thorn_lotus',
 # frog
 'm_frog1': 'animals/giant_frog', 'm_frog2': 'animals/spiny_frog', 'm_frog3': 'animals/blink_frog_new', 'm_frog4': 'unique/prince_ribbit', 'm_x29': 'animals/giant_toad',
 # turtle
 'm_tur1': 'animals/snapping_turtle_new', 'm_tur2': 'animals/turtle', 'm_tur3': ('animals/alligator_snapping_turtle_new', '#ff6a2a'), 'm_tur4': 'animals/alligator_snapping_turtle_old',
 # octopus
 'm_oct1': 'aquatic/kraken_head_new', 'm_oct2': 'siren_new', 'm_oct3': 'aquatic/kraken_head_old', 'm_x25': ('aquatic/kraken_head_new', '#6a3ab0'),
 # hydra
 'm_hyd1': 'dragons/hydra_2_new', 'm_hyd2': 'dragons/hydra_3_new', 'm_hyd3': 'unique/lernaean_hydra', 'm_x14': 'dragons/hydra_5_new',
 # bomb
 'm_bomb1': 'nonliving/orb_of_fire_old', 'm_bomb2': 'nonliving/orb_of_ice', 'm_bomb3': 'nonliving/orb_of_electricity', 'm_bomb4': 'nonliving/orb_of_destruction_1',
 'm_x22': 'fungi_plants/giant_spore',
 # elemental
 'm_el1': 'nonliving/fire_elemental_new', 'm_el2': 'nonliving/water_elemental_new', 'm_el3': 'nonliving/air_elemental_new', 'm_el4': 'nonliving/earth_elemental',
 'm_el5': 'demons/efreet', 'm_el6': 'demons/blizzard_demon', 'm_el7': ('nonliving/twister_1', '#ffe04a'), 'm_el8': 'nonliving/iron_elemental',
 'm_el9': 'holy/cherub', 'm_el10': 'demons/shadow_demon', 'm_x32': 'abyss/silver_star',
 # mimic
 'm_mim1': 'dungeon/chest_2_open', 'm_mim2': ('dungeon/chest_2_open', '#a84a3a'), 'm_mim3': ('dungeon/chest_2_open', '#ffd23a'), 'm_mim4': ('dungeon/chest_2_open', '#8a3ae8'),
 # gel families of this game
 'm_gst1': ('amorphous/azure_jelly_new', '#ff8ad8'), 'm_gst2': ('amorphous/acid_blob', '#5ac83a'), 'm_gst3': 'unique/royal_jelly',
 'm_shg1': 'animals/giant_snail', 'm_shg2': ('animals/giant_snail', '#a8b8c8'), 'm_shg3': ('animals/elephant_slug', '#ff6a2a'),
 'm_rot1': 'spriggan/spriggan_druid', 'm_rot2': ('spriggan/spriggan', '#5a4a8a'), 'm_rot3': ('spriggan/spriggan_druid', '#ffd23a'),
 'm_gkn1': 'spriggan/spriggan_rider', 'm_gkn2': 'holy/paladin', 'm_gkn3': 'hell_knight_old',
 'm_wyg1': 'forest_drake', 'm_wyg2': ('swamp_drake', '#8ad8ff'), 'm_wyg3': ('fire_drake', '#ffe04a'),
}
# the affixed cousins (m_h...) take one of their family's pool, tinted by their element
POOL = {
 'slime': ['amorphous/jelly', 'amorphous/acid_blob', 'amorphous/azure_jelly_new', 'unique/dissolution_new', 'amorphous/death_ooze_new', 'giant_amoeba_old'],
 'wolf': ['animals/wolf', 'animals/warg', 'animals/jackal_new', 'animals/hound', 'animals/war_dog', 'animals/hell_hound_new'],
 'bat': ['animals/bat', 'animals/giant_bat', 'animals/fire_bat', 'vault/megabat', 'vault/microbat', 'vault/phase_bat'],
 'plant': ['fungi_plants/plant', 'fungi_plants/oklob_plant', 'fungi_plants/thorn_lotus', 'fungi_plants/vine_stalker', 'fungi_plants/plant_crypt'],
 'goblin': ['goblin_new', 'hobgoblin_new', 'kobold_new', 'gnoll_new', 'big_kobold_old', 'hobgoblin_old'],
 'wisp': ['undead/lost_soul', 'nonliving/orb_of_fire_new', 'undead/hungry_ghost', 'animals/giant_firefly', 'undead/flying_skull'],
 'tree': ['dryad', 'fungi_plants/treant', 'nonliving/wood_golem', 'unique/leshy'],
 'bird': ['raven', 'animals/caustic_shrike', 'griffon', 'hippogriff_old', 'harpy', 'phoenix'],
 'golem': ['nonliving/clay_golem', 'nonliving/stone_golem', 'nonliving/iron_golem', 'nonliving/flesh_golem', 'nonliving/crystal_golem', 'nonliving/toenail_golem'],
 'skeleton': ['undead/skeletons/skeleton_humanoid_small_new', 'undead/skeletal_warrior_old', 'undead/skeletons/skeleton_humanoid_large_old', 'undead/wight_new', 'undead/revenant'],
 'mech': ['vault/vault_sentinel', 'juggernaut', 'nonliving/spellforged_servitor', 'vault/vault_guard_new', 'statues/guardian-eyeopen-flame_1'],
 'knight': ['orc_knight_new', 'deep_elf_knight_old', 'hell_knight_old', 'undead/vampire_knight_old', 'deep_dwarf_death_knight', 'vault/vault_guard_old'],
 'crab': ['animals/fire_crab', 'undead/zombies/zombie_crab', 'abyss/apocalypse_crab'],
 'fish': ['animals/giant_goldfish', 'animals/lava_fish', 'aquatic/shark_new', 'animals/jellyfish'],
 'mage': ['orc_sorcerer_new', 'deep_elf_mage', 'ogre_mage_new', 'deep_elf_conjurer', 'deep_elf_death_mage', 'necromancer_old', 'orc_wizard_new'],
 'serpent': ['animals/sea_snake_new', 'animals/anaconda_new', 'animals/black_mamba_new', 'animals/water_moccasin_new', 'animals/shock_serpent', 'animals/mana_viper'],
 'dragon': ['dragons/storm_dragon_new', 'dragons/quicksilver_dragon_new', 'dragons/iron_dragon', 'dragons/steam_dragon', 'dragons/mottled_dragon', 'fire_drake', 'death_drake', 'lindwurm'],
 'pudding': ['brown_ooze', 'amorphous/acid_blob', 'amorphous/death_ooze_old', 'giant_amoeba_new'],
 'rabbit': ['animals/quokka_new', 'animals/quokka_old'],
 'beast': ['animals/death_yak_new', 'animals/hog_new', 'animals/hell_hog_new', 'animals/black_bear_new', 'animals/polar_bear', 'animals/catoblepas', 'animals/ice_beast'],
 'insect': ['animals/killer_bee', 'animals/red_wasp', 'animals/giant_cockroach_new', 'animals/soldier_ant_new', 'animals/giant_mosquito', 'animals/giant_blowfly', 'animals/queen_bee'],
 'spider': ['animals/spider', 'animals/trapdoor_spider_new', 'animals/orb_spider', 'animals/wolf_spider_old', 'animals/redback_old'],
 'worm': ['animals/spiny_worm', 'animals/giant_leech', 'aquatic/swamp_worm_new', 'animals/worm_old', 'animals/brain_worm_new'],
 'ogre': ['hill_giant_new', 'stone_giant_new', 'fire_giant_new', 'frost_giant_new', 'ettin_new', 'two_headed_ogre_new', 'deep_troll', 'iron_troll', 'rock_troll'],
 'imp': ['demons/quasit_new', 'demons/shadow_imp_new', 'demons/lemure', 'demons/red_devil_new', 'demons/blue_devil_new', 'demons/hairy_devil', 'demons/rust_devil'],
 'gargoyle': ['nonliving/gargoyle', 'nonliving/metal_gargoyle', 'nonliving/molten_gargoyle'],
 'eye': ['eyes/giant_eyeball', 'eyes/eye_of_devastation_new', 'eyes/eye_of_draining', 'eyes/golden_eye_old', 'eyes/shining_eye_old'],
 'ghost': ['undead/ghost_old', 'undead/silent_spectre', 'undead/wraith', 'undead/shadow_new', 'undead/flayed_ghost_new', 'undead/drowned_soul'],
 'mummy': ['undead/mummy', 'undead/bog_body', 'undead/ghoul', 'undead/necrophage_new', 'undead/jiangshi', 'undead/guardian_mummy'],
 'mushroom': ['fungi_plants/wandering_mushroom_new', 'fungi_plants/wandering_mushroom_old', 'fungi_plants/deathcap', 'fungi_plants/giant_spore'],
 'cactus': ['fungi_plants/thorn_hunter', 'fungi_plants/thorn_lotus', 'fungi_plants/briar_patch'],
 'frog': ['animals/giant_frog', 'animals/spiny_frog', 'animals/blink_frog_old', 'animals/giant_toad', 'undead/zombies/zombie_toad'],
 'turtle': ['animals/snapping_turtle_old', 'animals/turtle', 'animals/alligator_snapping_turtle_new', 'undead/zombies/zombie_turtle'],
 'octopus': ['aquatic/kraken_head_new', 'aquatic/kraken_head_old', 'undead/zombies/zombie_kraken_head'],
 'hydra': ['dragons/hydra_1_new', 'dragons/hydra_2_new', 'dragons/hydra_3_new', 'dragons/hydra_4_new', 'dragons/hydra_5_new'],
 'bomb': ['nonliving/orb_of_fire_new', 'nonliving/orb_of_ice', 'nonliving/orb_of_electricity', 'nonliving/fulminant_prism_1', 'nonliving/ball_lightning'],
 'elemental': ['nonliving/fire_elemental_old', 'nonliving/water_elemental_old', 'nonliving/air_elemental_old', 'nonliving/earth_elemental'],
 'mimic': ['dungeon/chest_2_open'],
}
# element tint by the cousin's prefix
TINT = {'炎': '#ff5a1a', '霜': '#8ad8ff', '雷': '#ffe04a', '冥': '#7a4ab8', '嵐': '#5ae88a', '潮': '#3a9aff', '岩': '#b08a5a', '聖': '#fff0b0'}
