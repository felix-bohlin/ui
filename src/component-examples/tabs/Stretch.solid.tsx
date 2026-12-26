/** @jsxImportSource @solidjs/web */
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Field,
  Tabs,
  TabsItem,
  TabsLabel,
  TabsPanel,
} from "opui-css/solid"

export default function Stretch() {
  return (
    <Tabs name="stretch-tabs" stretch>
      <TabsItem defaultChecked>
        <TabsLabel>Account</TabsLabel>
        <TabsPanel>
          <Card variant="outlined">
            <CardHeader>
              <h3>Account</h3>
              <p>Change the name your band sees on setlists.</p>
            </CardHeader>
            <CardContent>
              <Field for="tabs-stretch-1" label="Name">
                <input
                  autocomplete="name"
                  id="tabs-stretch-1"
                  name="name"
                  defaultValue="Pedro Duarte"
                />
              </Field>
              <Field for="tabs-stretch-2" label="Username">
                <input
                  autocomplete="username"
                  id="tabs-stretch-2"
                  name="username"
                  defaultValue="peduarte"
                />
              </Field>
            </CardContent>
            <CardActions>
              <Button variant="filled">Save changes</Button>
            </CardActions>
          </Card>
        </TabsPanel>
      </TabsItem>
      <TabsItem>
        <TabsLabel>Password</TabsLabel>
        <TabsPanel>
          <Card variant="outlined">
            <CardHeader>
              <h3>Password</h3>
              <p>After you save, you sign in again on your other devices.</p>
            </CardHeader>
            <CardContent>
              <Field for="tabs-stretch-3" label="Current password">
                <input
                  autocomplete="current-password"
                  id="tabs-stretch-3"
                  name="current-password"
                  type="password"
                />
              </Field>
              <Field for="tabs-stretch-4" label="New password">
                <input
                  autocomplete="new-password"
                  id="tabs-stretch-4"
                  name="new-password"
                  type="password"
                />
              </Field>
            </CardContent>
            <CardActions>
              <Button variant="filled">Save password</Button>
            </CardActions>
          </Card>
        </TabsPanel>
      </TabsItem>
    </Tabs>
  )
}
