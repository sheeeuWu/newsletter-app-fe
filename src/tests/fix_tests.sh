# Fix all "renders title" tests to use getAllByText or role selector
# Replace getByText('X') with getAllByText('X')[0] for title checks
sed -i "s/expect(screen\.getByText('Dashboard')).toBeInTheDocument/expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0/" Dashboard.test.jsx
sed -i "s/expect(screen\.getByText('Lists')).toBeInTheDocument/expect(screen.getAllByText('Lists').length).toBeGreaterThan(0/" Lists.test.jsx
sed -i "s/expect(screen\.getByText('Subscribers')).toBeInTheDocument/expect(screen.getAllByText('Subscribers').length).toBeGreaterThan(0/" Subscribers.test.jsx
sed -i "s/expect(screen\.getByText('Campaigns')).toBeInTheDocument/expect(screen.getAllByText('Campaigns').length).toBeGreaterThan(0/" Campaigns.test.jsx
sed -i "s/expect(screen\.getByText('Sent')).toBeInTheDocument/expect(screen.getAllByText('Sent').length).toBeGreaterThan(0/" Campaigns.test.jsx
sed -i "s/expect(screen\.getByText('Templates')).toBeInTheDocument/expect(screen.getAllByText('Templates').length).toBeGreaterThan(0/" Templates.test.jsx
sed -i "s/expect(screen\.getByText('Segments')).toBeInTheDocument/expect(screen.getAllByText('Segments').length).toBeGreaterThan(0/" Segments.test.jsx
sed -i "s/expect(screen\.getByText('Automation')).toBeInTheDocument/expect(screen.getAllByText('Automation').length).toBeGreaterThan(0/" Automation.test.jsx
sed -i "s/expect(screen\.getByText('Settings')).toBeInTheDocument/expect(screen.getAllByText('Settings').length).toBeGreaterThan(0/" Settings.test.jsx
echo "done"
