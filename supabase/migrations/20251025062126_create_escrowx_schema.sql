/*
  # EscrowX Database Schema

  ## Overview
  Creates the database structure for EscrowX - a blockchain-powered escrow platform
  for freelancers and clients using Stellar blockchain.

  ## New Tables
  
  ### `profiles`
  - `id` (uuid, primary key) - References auth.users
  - `email` (text) - User email
  - `full_name` (text) - User's full name
  - `role` (text) - Either 'client' or 'freelancer'
  - `wallet_address` (text) - Stellar wallet address
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `escrows`
  - `id` (uuid, primary key) - Unique escrow identifier
  - `client_id` (uuid) - References profiles(id) - Client who created escrow
  - `freelancer_wallet` (text) - Freelancer's Stellar wallet address
  - `freelancer_id` (uuid, nullable) - References profiles(id) - Matched freelancer
  - `amount` (numeric) - Escrow amount in USDC
  - `project_name` (text) - Name of the project
  - `project_description` (text) - Detailed project description
  - `status` (text) - Escrow status: 'locked', 'pending_release', 'released', 'disputed'
  - `transaction_hash` (text, nullable) - Stellar blockchain transaction hash
  - `created_at` (timestamptz) - Escrow creation timestamp
  - `released_at` (timestamptz, nullable) - Timestamp when funds were released
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  
  ### Row Level Security (RLS)
  - All tables have RLS enabled
  - Profiles: Users can read/update their own profile
  - Escrows: Clients can create and manage their escrows
  - Escrows: Freelancers can view escrows assigned to them
  - Escrows: Users can only update escrows they're involved in

  ## Important Notes
  1. Wallet addresses are stored as text for Stellar compatibility
  2. Amounts use numeric type for precise financial calculations
  3. Status field uses text with specific allowed values
  4. Transaction hashes link to Stellar testnet for verification
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('client', 'freelancer')),
  wallet_address text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create escrows table
CREATE TABLE IF NOT EXISTS escrows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  freelancer_wallet text NOT NULL,
  freelancer_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  amount numeric NOT NULL CHECK (amount > 0),
  project_name text NOT NULL,
  project_description text NOT NULL,
  status text NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'pending_release', 'released', 'disputed')),
  transaction_hash text,
  created_at timestamptz DEFAULT now(),
  released_at timestamptz,
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE escrows ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Escrows policies
CREATE POLICY "Clients can view their own escrows"
  ON escrows FOR SELECT
  TO authenticated
  USING (client_id = auth.uid());

CREATE POLICY "Freelancers can view escrows assigned to them"
  ON escrows FOR SELECT
  TO authenticated
  USING (
    freelancer_id = auth.uid() OR
    freelancer_wallet IN (
      SELECT wallet_address FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Clients can create escrows"
  ON escrows FOR INSERT
  TO authenticated
  WITH CHECK (client_id = auth.uid());

CREATE POLICY "Clients can update their own escrows"
  ON escrows FOR UPDATE
  TO authenticated
  USING (client_id = auth.uid())
  WITH CHECK (client_id = auth.uid());

CREATE POLICY "Freelancers can update escrows assigned to them"
  ON escrows FOR UPDATE
  TO authenticated
  USING (
    freelancer_id = auth.uid() OR
    freelancer_wallet IN (
      SELECT wallet_address FROM profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    freelancer_id = auth.uid() OR
    freelancer_wallet IN (
      SELECT wallet_address FROM profiles WHERE id = auth.uid()
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_escrows_client_id ON escrows(client_id);
CREATE INDEX IF NOT EXISTS idx_escrows_freelancer_id ON escrows(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_escrows_freelancer_wallet ON escrows(freelancer_wallet);
CREATE INDEX IF NOT EXISTS idx_escrows_status ON escrows(status);
CREATE INDEX IF NOT EXISTS idx_profiles_wallet_address ON profiles(wallet_address);